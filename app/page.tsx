"use client"

import * as React from "react"
import Image from "next/image"
import kickBOTLogo from "./assets/kickbot.png"
import LoadingBubble from "@/app/components/LoadingBubble"
import PromptSuggestionsRow from "@/app/components/PromptSuggestionsRow"

interface Message {
    role: 'user' | 'assistant';
    content: string;
    id: string;
}

export default function Home() {
    const [messages, setMessages] = React.useState<Message[]>([])
    const [input, setInput] = React.useState("")
    const [isLoading, setIsLoading] = React.useState(false)
    const [showInitialLoader, setShowInitialLoader] = React.useState(true)

    React.useEffect(() => {
        const timer = setTimeout(() => setShowInitialLoader(false), 2000)
        return () => clearTimeout(timer)
    }, [])

    const sendMessage = async (content: string) => {
        if (!content.trim() || isLoading) return;

        const userMessage: Message = {
            role: 'user',
            content: content,
            id: Date.now().toString()
        };

        setMessages(prev => [...prev, userMessage]);
        setIsLoading(true);

        try {
            console.log('Sending to Gemini API:', content);

            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    messages: [...messages, userMessage].map(m => ({
                        role: m.role,
                        content: m.content
                    }))
                })
            });

            console.log('Response status:', response.status);

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log('Response data:', data);

            if (data.message && data.message.content) {
                const assistantMessage: Message = {
                    role: 'assistant',
                    content: data.message.content,
                    id: (Date.now() + 1).toString()
                };
                setMessages(prev => [...prev, assistantMessage]);
            } else {
                throw new Error('Invalid response format');
            }
        } catch (error) {
            console.error('Chat Error:', error);
            const errorMessage: Message = {
                role: 'assistant',
                content: `Sorry, I encountered an error: ${error instanceof Error ? error.message : 'Unknown error'}. Please try again!`,
                id: (Date.now() + 1).toString()
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handlePrompt = (promptText: string) => {
        sendMessage(promptText);
    }

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (!input.trim() || isLoading) return

        sendMessage(input);
        setInput("");
    }

    const noMessages = messages.length === 0;

    return (
        <main>
            <div className="logo-container">
                <Image src={kickBOTLogo} width={300} height={300} alt="kickBOT LOGO" />
            </div>

            <section className={noMessages ? "" : "populated"}>
                {noMessages ? (
                    <div className="starter-text">
                        {showInitialLoader ? (
                            <LoadingBubble />
                        ) : (
                            <>
                                <p>
                                    The Ultimate Place for Football super fans!
                                    Ask Kickbot anything about football and it will come back with
                                    the most up-to-date answers.
                                </p>
                                <PromptSuggestionsRow onPromptClick={handlePrompt} />
                            </>
                        )}
                    </div>
                ) : (
                    <div className="messages-container">
                        {messages.map((m) => (
                            <div
                                key={m.id}
                                className={`bubble ${m.role === "user" ? "user" : "assistant"}`}
                            >
                                <div className="message-content">
                                    {m.content}
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="bubble assistant">
                                <LoadingBubble />
                            </div>
                        )}
                    </div>
                )}
            </section>

            <form onSubmit={handleSubmit} className="input-form">
                <input
                    className="question-box"
                    onChange={(e) => setInput(e.target.value)}
                    value={input}
                    placeholder="Ask me something about football..."
                    disabled={isLoading}
                />
                <input
                    type="submit"
                    value={isLoading ? "Sending..." : "Send"}
                    disabled={isLoading || !input.trim()}
                />
            </form>
        </main>
    )
}