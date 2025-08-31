import React from "react";
import PromptSuggestionButton from "@/app/components/PromptSuggestionButton";

interface PromptSuggestionsRowProps {
    onPromptClick: (promptText: string) => void;
}

const PromptSuggestionsRow: React.FC<PromptSuggestionsRowProps> = ({ onPromptClick }) => {
    const prompts = [
        "Who is the all-time top scorer in World Cup history?",
        "Explain the offside rule in simple words ⚽",
        "Tell me today’s latest football transfer news",
        "Who has won more Ballon d'Ors: Messi or Ronaldo?",
        "What are the top 5 football rivalries in the world?",
        "Show me the current UEFA Champions League standings",
        "Which formations are most common in modern football?",
        "Who are the rising young stars to watch this season?",
        "Summarize the history of the FIFA World Cup",
        "What’s the difference between La Liga, Premier League, and Serie A?"
    ];

    return (
        <div className="prompt-suggestion-row">
            {prompts.map((prompt, index) => (
                <PromptSuggestionButton
                    key={`suggestion-${index}`}
                    text={prompt}
                    onClick={() => onPromptClick(prompt)}
                />
            ))}
        </div>
    );
};

export default PromptSuggestionsRow;
