import { GoogleGenerativeAI } from "@google/generative-ai";
import { DataAPIClient } from "@datastax/astra-db-ts";
import { createOpenAI } from "@ai-sdk/openai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!);

// Keep OpenAI for embeddings only (very cheap)
const openai = createOpenAI({ apiKey: process.env.OPENAI_API_KEY! });

const client = new DataAPIClient(process.env.ASTRA_DB_APPLICATION_TOKEN!);
const db = client.db(process.env.ASTRA_DB_API_ENDPOINT!, {
    keyspace: process.env.ASTRA_DB_NAMESPACE,
});

export async function POST(req: Request) {
    try {
        const { messages } = await req.json();
        const latestMessage = messages[messages.length - 1]?.content;

        // Create embedding for user question (using OpenAI embedding - very cheap)
        let embedding;
        let context = "";

        try {
            const embeddingResponse = await openai.embeddings({
                model: "text-embedding-3-small",
                input: latestMessage,
            });
            embedding = embeddingResponse.data[0].embedding;

            // Search vector database
            const collection = await db.collection(process.env.ASTRA_DB_COLLECTION!);
            const cursor = collection.find({}, {
                sort: { $vector: embedding },
                limit: 3,
            });

            const documents = await cursor.toArray();
            context = documents.map(doc => doc.text).join('\n\n');
        } catch (embeddingError) {
            console.log('Vector search failed, using Gemini without context:', embeddingError);
        }

        // Use Gemini for text generation
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });

        const prompt = context
            ? `You are KickBot, a helpful football assistant. Use the following context to answer the user's question. If the context doesn't contain relevant information, use your general football knowledge.

Context:
${context}

Question: ${latestMessage}

Provide a helpful and accurate answer about football:`
            : `You are KickBot, a helpful football assistant. Answer this football question: ${latestMessage}`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        return new Response(JSON.stringify({ text }), {
            headers: { "Content-Type": "application/json" },
        });
    } catch (err) {
        console.error("Chat route error:", err);
        return new Response("Internal Server Error", { status: 500 });
    }
}