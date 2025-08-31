import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!);

// ------------------- TYPES -------------------
interface FootballDataTeam {
    name: string;
    shortName?: string;
}

interface FootballDataScore {
    fullTime?: { home: number; away: number };
    halfTime?: { home: number; away: number };
}

interface FootballDataMatch {
    homeTeam: FootballDataTeam;
    awayTeam: FootballDataTeam;
    score: FootballDataScore;
    status: string;
    minute?: number;
}

// Alternative API (TheSportsDB) response
interface TheSportsDBEvent {
    strHomeTeam: string;
    strAwayTeam: string;
    intHomeScore: string | null;
    intAwayScore: string | null;
    strStatus: string;
    strLeague: string;
    strProgress?: string;
}

interface AlternativeMatch {
    homeTeam: string;
    awayTeam: string;
    homeScore: string | number;
    awayScore: string | number;
    status: string;
    league: string;
    time?: string;
}

interface ChatMessage {
    content: string;
}

// ------------------- FETCH LIVE SCORES -------------------
async function fetchLiveScores(): Promise<string> {
    try {
        const response = await fetch(
            "https://api.football-data.org/v4/competitions/PL/matches?status=LIVE",
            {
                headers: {
                    "X-Auth-Token": process.env.FOOTBALL_DATA_API_KEY || "demo",
                },
            }
        );

        if (response.status === 429) {
            return await fetchFromAlternativeSource();
        }

        const data = await response.json();
        return formatMatches(data.matches as FootballDataMatch[] || []);

    } catch (_err) {
        console.log("Primary API failed, trying alternative...");
        return await fetchFromAlternativeSource();
    }
}

// ------------------- ALTERNATIVE SOURCE -------------------
async function fetchFromAlternativeSource(): Promise<string> {
    try {
        const response = await fetch(
            "https://www.thesportsdb.com/api/v1/json/3/livescore.php?l=4328"
        );
        const data: { events: TheSportsDBEvent[] | null } = await response.json();

        if (data.events && data.events.length > 0) {
            const liveMatches: AlternativeMatch[] = data.events.map((match: TheSportsDBEvent) => ({
                homeTeam: match.strHomeTeam,
                awayTeam: match.strAwayTeam,
                homeScore: match.intHomeScore ?? "0",
                awayScore: match.intAwayScore ?? "0",
                status: match.strStatus,
                league: match.strLeague,
                time: match.strProgress,
            }));

            return formatAlternativeMatches(liveMatches);
        }

        return "No live matches found at the moment.";

    } catch (err) {
        console.error("Alternative API failed:", err);
        return getFallbackMessage();
    }
}

// ------------------- FORMAT FUNCTIONS -------------------
function formatMatches(matches: FootballDataMatch[]): string {
    if (matches.length === 0) {
        return "⚽ No live Premier League matches are currently being played.\n\nCheck back during match days (usually weekends and weekday evenings UK time).";
    }

    const formatted = matches.map(match => {
        const home = match.homeTeam.shortName || match.homeTeam.name;
        const away = match.awayTeam.shortName || match.awayTeam.name;
        const homeScore = match.score.fullTime?.home ?? match.score.halfTime?.home ?? 0;
        const awayScore = match.score.fullTime?.away ?? match.score.halfTime?.away ?? 0;
        const status = match.status === "IN_PLAY" ? "⚽ LIVE" : match.status;
        const minute = match.minute ? ` (${match.minute}')` : "";

        return `🔴 ${status}: ${home} ${homeScore}-${awayScore} ${away}${minute}`;
    }).join("\n");

    return `⚽ LIVE PREMIER LEAGUE MATCHES:\n\n${formatted}`;
}

function formatAlternativeMatches(matches: AlternativeMatch[]): string {
    const formatted = matches.map(match => {
        return `🔴 LIVE: ${match.homeTeam} ${match.homeScore}-${match.awayScore} ${match.awayTeam}${match.time ? ` (${match.time})` : ""}`;
    }).join("\n");

    return `⚽ LIVE FOOTBALL MATCHES:\n\n${formatted}`;
}

function getFallbackMessage(): string {
    const currentHour = new Date().getHours();
    const isMatchTime = currentHour >= 12 && currentHour <= 22;

    if (isMatchTime) {
        return `⚽ Unable to fetch live scores right now, but matches might be playing!
    
🔍 Check these sources for live scores:
• ESPN: https://espn.com/soccer
• BBC Sport: https://bbc.com/sport/football
• Sky Sports: https://skysports.com/football

📅 Premier League matches are typically:
• Saturdays: 12:30, 15:00, 17:30 GMT
• Sundays: 14:00, 16:30 GMT  
• Weekdays: 19:45, 20:00 GMT`;
    } else {
        return `⚽ No live matches expected at this time.

📅 Premier League matches typically play:
• Saturdays: 12:30, 15:00, 17:30 GMT
• Sundays: 14:00, 16:30 GMT
• Weekdays: 19:45, 20:00 GMT

🔍 For latest fixtures: https://premierleague.com/fixtures`;
    }
}

// ------------------- SYSTEM PROMPT -------------------
function createEnhancedPrompt(userMessage: string, liveData: string): string {
    return `You are KickBot, an expert football assistant with access to REAL LIVE football data.

🔴 CURRENT LIVE FOOTBALL DATA:
${liveData}

User Question: ${userMessage}

IMPORTANT INSTRUCTIONS:
1. If the user asks about "live scores", "current matches", "what games are on", or similar - USE THE LIVE DATA ABOVE
2. Present the live data in an engaging way with emojis and clear formatting
3. If asking about specific teams, check if they're in the live data
4. If no live matches, explain when matches typically occur
5. For other football questions, use your general knowledge
6. Always be enthusiastic about football! ⚽

Remember: You now have access to REAL live football data, so provide accurate current information!`;
}

// ------------------- POST HANDLER -------------------
export async function POST(req: Request) {
    try {
        const body: { messages: ChatMessage[] } = await req.json();
        const latestMessage = body.messages[body.messages.length - 1]?.content ?? "";

        const liveKeywords = ["live", "score", "current", "now", "playing", "match", "today", "games"];
        const wantsLiveData = liveKeywords.some(keyword =>
            latestMessage.toLowerCase().includes(keyword)
        );

        let prompt: string;

        if (wantsLiveData) {
            console.log("🔍 Fetching live football data...");
            const liveData = await fetchLiveScores();
            console.log("✅ Live data fetched:", liveData.substring(0, 100));
            prompt = createEnhancedPrompt(latestMessage, liveData);
        } else {
            prompt = `You are KickBot, a helpful football assistant. Answer this question: ${latestMessage}`;
        }

        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent(prompt);
        const response = await result.response as { text(): string };
        const text = response.text();

        return new Response(JSON.stringify({
            message: {
                role: "assistant",
                content: text,
                id: Date.now().toString()
            }
        }), { headers: { "Content-Type": "application/json" } });

    } catch (err) {
        console.error("Chat route error:", err);
        return new Response(JSON.stringify({
            message: {
                role: "assistant",
                content: "Sorry, I'm having trouble right now. Please try again!",
                id: Date.now().toString()
            }
        }), { headers: { "Content-Type": "application/json" } });
    }
}
