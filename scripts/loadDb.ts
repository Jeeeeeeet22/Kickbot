import { DataAPIClient } from "@datastax/astra-db-ts";
import dotenv from "dotenv";
dotenv.config();

if (
    !process.env.ASTRA_DB_APPLICATION_TOKEN ||
    !process.env.ASTRA_DB_API_ENDPOINT ||
    !process.env.ASTRA_DB_NAMESPACE ||
    !process.env.ASTRA_DB_COLLECTION
) {
    throw new Error("Missing required .env variables");
}

const client = new DataAPIClient(process.env.ASTRA_DB_APPLICATION_TOKEN);
const db = client.db(process.env.ASTRA_DB_API_ENDPOINT, {
    keyspace: process.env.ASTRA_DB_NAMESPACE,
});

async function loadSampleData() {
    const collection = await db.collection(process.env.ASTRA_DB_COLLECTION);

    const sampleData = [
        { url: "https://www.footballhistory.org/", summary: "Football History official site" },
        { url: "https://en.wikipedia.org/wiki/Football", summary: "Wikipedia: Football" },
        { url: "https://www.britannica.com/sports/football-soccer", summary: "Britannica: Football (Soccer)" },
        { url: "https://www.uefa.com/", summary: "UEFA Official site" },
        { url: "https://en.wikipedia.org/wiki/Ballon_d%27Or", summary: "Wikipedia: Ballon d'Or" },
        { url: "https://www.profootballhof.com/football-history/football-history/", summary: "Pro Football Hall of Fame history" },
        { url: "https://thepfsa.co.uk/football-history/", summary: "PFSA Football History" },
        { url: "https://en.wikipedia.org/wiki/Premier_League", summary: "Wikipedia: Premier League" },
        { url: "https://www.premierleague.com/en/history", summary: "Premier League Official History" },
        { url: "https://en.wikipedia.org/wiki/History_of_football_in_England", summary: "Wikipedia: History of football in England" },
        { url: "https://en.wikipedia.org/wiki/Football_in_Spain", summary: "Wikipedia: Football in Spain" },
        { url: "https://www.topendsports.com/sport/soccer/list-league-la-liga.htm", summary: "Topend Sports: List of La Liga clubs" },
        { url: "https://en.wikipedia.org/wiki/Bundesliga", summary: "Wikipedia: Bundesliga" },
        { url: "https://en.wikipedia.org/wiki/Serie_A", summary: "Wikipedia: Serie A" },

        // Added URLs from latest list
        { url: "https://www.fifa.com", summary: "FIFA Official site" },
        { url: "https://www.theifab.com", summary: "IFAB Official rules site" },
        { url: "https://www.conmebol.com", summary: "CONMEBOL Official site" },
        { url: "https://www.the-afc.com", summary: "AFC Official site" },
        { url: "https://www.cafonline.com", summary: "CAF Official site" },
        { url: "https://www.concacaf.com", summary: "CONCACAF Official site" },
        { url: "https://www.oceaniafootball.com", summary: "OFC Official site" },

        // Databases & Encyclopedias
        { url: "https://www.transfermarkt.com", summary: "Transfermarkt: Transfers & market values" },
        { url: "https://fbref.com", summary: "FBref: Football stats database" },
        { url: "https://www.soccerway.com", summary: "Soccerway: Fixtures & results" },
        { url: "https://www.worldfootball.net", summary: "WorldFootball.net: Stats & history" },
        { url: "https://www.rsssf.org", summary: "RSSSF: Historical football statistics" },

        // Advanced Analytics & Scouting
        { url: "https://theanalyst.com", summary: "Opta Analyst: Advanced analytics" },
        { url: "https://statsbomb.com", summary: "StatsBomb: Advanced football analytics" },
        { url: "https://www.whoscored.com", summary: "WhoScored: Player & team stats" },
        { url: "https://www.sofascore.com", summary: "SofaScore: Live scores & stats" },
        { url: "https://www.fotmob.com", summary: "FotMob: Live scores & stats" },

        // News, Features & Reporting
        { url: "https://www.bbc.com/sport/football", summary: "BBC Sport: Football news" },
        { url: "https://www.theguardian.com/football", summary: "The Guardian: Football news & features" },
        { url: "https://www.skysports.com/football", summary: "Sky Sports: Football news & analysis" },
        { url: "https://www.espn.com/soccer", summary: "ESPN FC: Football news & stats" },
        { url: "https://www.theathletic.com/football", summary: "The Athletic: Football coverage" },
        { url: "https://www.fourfourtwo.com", summary: "FourFourTwo: Tactics & analysis" },
        { url: "https://www.goal.com", summary: "GOAL: Football news & match reports" },

        // Fixtures, Livescores & Odds
        { url: "https://www.livescore.com", summary: "LiveScore: Fixtures & live scores" },
        { url: "https://www.flashscore.com", summary: "Flashscore: Live results & stats" },

        // Specialist / Reference
        { url: "https://www.premierinjuries.com", summary: "Premier Injuries: Injury reports" },
        { url: "https://stadiumdb.com", summary: "StadiumDB: Stadium information" },
        { url: "https://www.historicalkits.co.uk", summary: "Historical Football Kits" },
        { url: "https://www.coachesvoice.com", summary: "The Coaches' Voice: Tactical insights" },
        { url: "https://spielverlagerung.com", summary: "Spielverlagerung: Tactical analysis" },
    ];

    const res = await collection.insertMany(sampleData.map((item) => ({
        ...item,
        createdAt: new Date(),
    })));

    console.log("✅ Inserted dummy data count:", res.insertedCount);
    process.exit(0);
}

loadSampleData();
