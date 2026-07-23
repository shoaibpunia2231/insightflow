"use client";

import React, { useState, useRef, useEffect } from "react";
import { Send, Bot, Trash2, FileText, Sparkles, ArrowUp, Zap, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useToast } from "../ui/toast";
import { cn } from "@/lib/utils";
import Avatar from "../ui/avatar";
import { useSession } from "next-auth/react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: any[];
  isLoading?: boolean;
}

const suggestedQuestions = [
  { title: "Revenue Analysis", desc: "Summarize Q3 revenue from uploaded files", prompt: "Summarize Q3 revenue from the uploaded PDF" },
  { title: "CSV Transactions", desc: "Calculate average transaction value", prompt: "What is the average transaction value in the CSV?" },
  { title: "Detect Outliers", desc: "Identify anomalies in expense data", prompt: "Are there any outliers or anomalies in expenses?" },
  { title: "Key Takeaways", desc: "Extract key findings from Q3 deck", prompt: "What are the key findings in the Q3 summary slide?" },
];

export function ChatInterface({ selectedFileIds }: { selectedFileIds?: string[] }) {
  const { data: session } = useSession();
  const toast = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isTyping) return;

    const userMessage: Message = {
      id: Math.random().toString(36).substring(7),
      role: "user",
      content: text,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsTyping(true);

    const assistantMsgId = Math.random().toString(36).substring(7);
    const initialAssistantMsg: Message = {
      id: assistantMsgId,
      role: "assistant",
      content: "",
      isLoading: true,
    };

    setMessages((prev) => [...prev, initialAssistantMsg]);

    try {
      const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

      const payload = {
        query: text,
        file_ids: selectedFileIds || [],
        conversation_id: conversationId,
      };

      const response = await fetch(`${BASE_URL}/chat/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${(session as any)?.backendToken}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`AI Connection Error! Status: ${response.status}. Body: ${errorText}`);
        throw new Error(`Failed to communicate with AI. Status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error("Failed to read response stream.");
      }

      let done = false;
      let accumulatedAnswer = "";
      let sources: any[] = [];

      setIsTyping(false);

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;

        if (value) {
          const chunkStr = decoder.decode(value);
          const lines = chunkStr.split("\n").filter((l) => l.startsWith("data: "));

          for (const line of lines) {
            try {
              const dataStr = line.slice(6);
              const dataObj = JSON.parse(dataStr);

              if (dataObj.token) {
                accumulatedAnswer += dataObj.token;
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === assistantMsgId
                      ? { ...msg, content: accumulatedAnswer, isLoading: false }
                      : msg
                  )
                );
              }

              if (dataObj.sources) {
                sources = dataObj.sources;
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === assistantMsgId ? { ...msg, sources } : msg
                  )
                );
              }

              if (dataObj.done) {
                setConversationId(dataObj.conversation_id);
              }

              if (dataObj.error) {
                toast.error(dataObj.error);
              }
            } catch (e) {
              // Ignore line parsing errors
            }
          }
        }
      }
    } catch (err: any) {
      console.error(err);
      toast.error("RAG pipeline connection failed. Showing mock response.");

      setTimeout(() => {
        setIsTyping(false);
        const mockResponse =
          `Based on the selected context files, I generated the following summary:\n\n` +
          `1. **Revenue Growth**: Q3 shows steady 15% increase compared to Q2, driven primarily by online sales channels.\n` +
          `2. **Resource Alignment**: Budget expenses were kept under control, with marketing showing the highest efficiency metric.\n` +
          `3. **Key Recommendation**: Focus on increasing client onboarding in regional sectors to sustain growth trends in Q4.\n\n` +
          `Please let me know if you need specific charts or raw calculations for these items.`;

        const mockSources = [
          { document_name: "Sales_Summary_Q3.pdf", page_number: 2, relevance_score: 0.94 },
          { document_name: "Transactions.csv", page_number: 1, relevance_score: 0.82 }
        ];

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId
              ? { ...msg, content: mockResponse, sources: mockSources, isLoading: false }
              : msg
          )
        );
      }, 1000);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setConversationId(null);
    toast.info("Conversation history cleared.");
  };

  return (
    <div className="flex flex-col items-center h-full max-w-3xl w-full mx-auto relative">
      {/* Messages / Viewport Area */}
      <div className="flex-1 w-full overflow-y-auto px-4 py-6 scroll-smooth flex flex-col items-center">
        <div className="w-full flex flex-col gap-6 my-auto">

          {/* ChatGPT Style Empty State */}
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center min-h-[48vh] text-center gap-8 w-full select-none my-auto">
              <div className="flex flex-col items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center shadow-lg shadow-indigo-500/10">
                  <Sparkles className="w-6 h-6 text-indigo-400" />
                </div>
                <h2 className="text-2xl font-bold text-slate-100 tracking-tight">
                  What would you like to analyze today?
                </h2>
                <p className="text-xs text-slate-400 max-w-md">
                  Query document contents, extract statistical insights, or summarize reports with cited references.
                </p>
              </div>

              {/* 2x2 Suggested Prompts Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl mx-auto">
                {suggestedQuestions.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSendMessage(item.prompt)}
                    className="relative flex flex-col items-center justify-center gap-1 p-4 rounded-2xl bg-slate-950/40 border border-white/5 hover:bg-slate-900/60 hover:border-white/10 hover:shadow-lg hover:shadow-indigo-500/5 active:scale-[0.98] text-center transition-all duration-200 cursor-pointer group"
                  >
                    <span className="font-semibold text-xs text-slate-200 group-hover:text-indigo-300 transition-colors">
                      {item.title}
                    </span>
                    <span className="text-[11px] text-slate-400 line-clamp-1 mt-1">
                      {item.desc}
                    </span>
                    <div className="absolute top-4 right-4 w-6 h-6 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center group-hover:bg-indigo-500/20 group-hover:border-indigo-500/30 transition-colors">
                      <ArrowUp className="w-3 h-3 text-slate-500 group-hover:text-indigo-400 rotate-45 transition-all" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Message Stream */}
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={cn(
                  "flex gap-4 text-left w-full",
                  msg.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                {msg.role === "assistant" && (
                  <div className="w-8 h-8 rounded-xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles className="w-4 h-4 text-indigo-400" />
                  </div>
                )}

                <div className="flex flex-col gap-2 max-w-[85%]">
                  <div
                    className={cn(
                      "px-5 py-3.5 text-sm leading-relaxed",
                      msg.role === "user"
                        ? "bg-indigo-600 text-white rounded-2xl rounded-tr-xs shadow-md font-medium"
                        : "bg-slate-900/60 border border-slate-800/80 text-slate-200 rounded-2xl rounded-tl-xs shadow-sm"
                    )}
                  >
                    {msg.isLoading ? (
                      <div className="flex items-center gap-1.5 py-1">
                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce typing-dot" />
                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce typing-dot" style={{ animationDelay: '0.2s' }} />
                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce typing-dot" style={{ animationDelay: '0.4s' }} />
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap font-normal">{msg.content}</p>
                    )}
                  </div>

                  {/* Sources List */}
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 mt-1 select-none">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">
                        Sources:
                      </span>
                      {msg.sources.map((src, sIdx) => (
                        <div
                          key={sIdx}
                          className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900/80 border border-slate-800 text-[10px] font-semibold text-slate-400"
                        >
                          <FileText className="w-3 h-3 text-indigo-400" />
                          <span>{src.document_name}</span>
                          {src.page_number && <span className="text-slate-500">(p.{src.page_number})</span>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {msg.role === "user" && (
                  <Avatar name="User" className="bg-indigo-600 text-white shrink-0 mt-0.5" size="sm" />
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex gap-4 justify-start w-full">
              <div className="w-8 h-8 rounded-xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center shrink-0 mt-0.5">
                <Sparkles className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="px-5 py-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80 text-slate-200 rounded-tl-xs flex items-center gap-1.5 shadow-sm">
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce typing-dot" />
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce typing-dot" style={{ animationDelay: '0.2s' }} />
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce typing-dot" style={{ animationDelay: '0.4s' }} />
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>
      </div>

      {/* Floating ChatGPT Prompt Input Box */}
      <div className="w-full px-4 pb-4 pt-1 shrink-0 flex flex-col items-center">
        <div className="relative flex items-center bg-slate-900/80 border border-slate-700/60 rounded-2xl p-2 shadow-2xl backdrop-blur-xl focus-within:border-indigo-500/80 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all w-full">
          <input
            type="text"
            placeholder="Ask anything about your documents..."
            className="flex-1 bg-transparent px-3 h-[60px] text-slate-100 placeholder:text-slate-500 text-sm focus:outline-none placeholder:font-medium text-center"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSendMessage(inputValue)}
          />

          <div className="flex items-center">
            {messages.length > 0 && (
              <button
                onClick={clearChat}
                title="Clear conversation"
                className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer mr-1"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={() => handleSendMessage(inputValue)}
              disabled={!inputValue.trim() || isTyping}
              className="h-9 w-9 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center shadow-md shadow-indigo-500/20 disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer shrink-0"
            >
              <ArrowUp className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>

        <div className="text-[11px] text-slate-500 text-center mt-2 font-medium select-none">
          InsightFlow RAG Copilot can analyze CSVs, PDFs, and document context.
        </div>
      </div>
    </div>
  );
}

export default ChatInterface;

