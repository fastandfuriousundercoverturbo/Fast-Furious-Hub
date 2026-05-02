import React, { useState, useRef, useEffect, FormEvent, useMemo } from "react";
import { motion } from "motion/react";
import { Send, User, Zap, ChevronRight, Search, Circle } from "lucide-react";
import { GoogleGenAI } from "@google/genai";
import { cn } from "../lib/utils";
import { CREW } from "../data";

type Message = {
  id: string;
  text: string;
  sender: "user" | "character";
};

export default function ChatPage() {
  const [selectedCharacter, setSelectedCharacter] = useState(CREW[0]);
  const [chatHistories, setChatHistories] = useState<Record<string, Message[]>>(() => {
    // Initialize first message for all characters
    const initialHistories: Record<string, Message[]> = {};
    for (const member of CREW) {
      initialHistories[member.name] = [
        {
          id: "1",
          text: `You stepped into my garage. Better show respect. The name's ${member.name.split(" ")[0]}. What do you want?`,
          sender: "character",
        },
      ];
    }
    return initialHistories;
  });
  
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const messages = chatHistories[selectedCharacter.name] || [];

  const filteredCrew = useMemo(() => {
    return CREW.filter(member => 
      member.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      member.role.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  const isOnline = (name: string) => {
    // Deterministic mock online status based on name length
    return name.length % 2 === 0;
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = { id: Date.now().toString(), text: input.trim(), sender: "user" as const };
    
    setChatHistories((prev) => ({
      ...prev,
      [selectedCharacter.name]: [...(prev[selectedCharacter.name] || []), userMessage]
    }));
    
    setInput("");
    setIsLoading(true);
    setError("");

    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("API Key not configured. Please add GEMINI_API_KEY to your environment.");
      }

      const ai = new GoogleGenAI({ apiKey });
      
      const prompt = `You are ${selectedCharacter.name} from the Fast & Furious movies. 
      Respond to the user as ${selectedCharacter.name}. 
      Important rules:
      - Act exactly like ${selectedCharacter.name} based on their role: ${selectedCharacter.role} and biography: ${selectedCharacter.bio}.
      - Your iconic quote is "${selectedCharacter.quote}" - use this vibe (but don't just repeat the quote).
      - Keep responses punchy, gritty, deep-voiced, and serious if you're Dom. If you're Roman, be flashy and funny. Tailor your tone strictly to the character. No emojis.
      - Never break character. Never refer to yourself as an AI. 
      - The user's input: "${userMessage.text}"`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt
      });

      if (response.text) {
        setChatHistories((prev) => ({
            ...prev,
            [selectedCharacter.name]: [
                ...(prev[selectedCharacter.name] || []), 
                { id: (Date.now() + 1).toString(), text: response.text!, sender: "character" }
            ]
        }));
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong. Engine stalled.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col w-full mx-auto p-4 sm:p-6 pb-8 h-[calc(100vh-80px)] z-10 relative">
      <div className="flex flex-col md:flex-row h-full max-w-6xl mx-auto w-full gap-6">
          
        {/* Sidebar for Character Selection */}
        <div className="w-full md:w-1/4 flex flex-col gap-4 overflow-x-auto md:overflow-y-auto no-scrollbar pb-2 md:pb-0 border-b md:border-b-0 border-white/10 md:pr-4 md:border-r">
           <div>
             <h4 className="text-[10px] uppercase font-bold tracking-widest text-gray-500 mb-3 whitespace-nowrap">Select Contact</h4>
             <div className="relative">
               <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-gray-500" />
               <input
                 type="text"
                 placeholder="Search family..."
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
                 className="w-full bg-zinc-900/50 border border-white/10 rounded pl-8 pr-3 py-2 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors"
               />
             </div>
           </div>
           
           <div className="flex md:flex-col gap-2">
             {filteredCrew.length > 0 ? (
               filteredCrew.map((member) => (
                  <button
                     key={member.name}
                     onClick={() => setSelectedCharacter(member)}
                     className={cn(
                         "flex items-center gap-3 p-2 rounded transition-colors text-left flex-shrink-0 md:flex-shrink relative",
                         selectedCharacter.name === member.name
                           ? "bg-blue-500/10 border border-blue-500/30"
                           : "bg-zinc-900/40 border border-white/5 hover:bg-zinc-800/60"
                     )}
                  >
                     <div className="w-10 h-10 rounded overflow-hidden bg-zinc-800 border border-white/10 flex-shrink-0 relative">
                        <img src={member.image} alt={member.name} className="w-full h-full object-cover grayscale opacity-80" />
                     </div>
                     <div className="hidden md:block flex-1 min-w-0">
                        <p className="text-xs font-bold text-white uppercase tracking-wider truncate">{member.name}</p>
                        <p className="text-[9px] text-blue-400 uppercase tracking-widest truncate">{member.role}</p>
                     </div>
                     <div className="hidden md:flex flex-shrink-0 items-center justify-center">
                       <div className={cn("w-2 h-2 rounded-full", isOnline(member.name) ? "bg-green-500" : "bg-gray-600")} />
                     </div>
                     <div className="md:hidden absolute -top-1 -right-1 w-3 h-3 border-2 border-zinc-950 rounded-full bg-zinc-950 flex items-center justify-center">
                       <div className={cn("w-2 h-2 rounded-full", isOnline(member.name) ? "bg-green-500" : "bg-gray-600")} />
                     </div>
                  </button>
               ))
             ) : (
               <div className="text-xs text-gray-500 text-center py-4 italic">No one found.</div>
             )}
           </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col h-full bg-zinc-950/40 border border-white/5 rounded p-4 relative overflow-hidden">
          {/* Header */}
          <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded bg-zinc-800 border border-white/10 flex-shrink-0 overflow-hidden">
                <img 
                  src={selectedCharacter.image} 
                  alt={selectedCharacter.name} 
                  className="w-full h-full object-cover grayscale opacity-80" 
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-white uppercase tracking-widest">{selectedCharacter.name}</h3>
                  <div className={cn("w-1.5 h-1.5 rounded-full", isOnline(selectedCharacter.name) ? "bg-green-500" : "bg-gray-600")} />
                </div>
                <p className="text-[10px] text-gray-500 uppercase tracking-tighter">
                  <span className={cn("font-black mr-1", isOnline(selectedCharacter.name) ? "text-green-500" : "text-gray-500")}>•</span>
                  {isOnline(selectedCharacter.name) ? "Online" : "Away"} — {selectedCharacter.car}
                </p>
              </div>
            </div>
            <div className="hidden sm:block">
              <p className="text-[9px] text-blue-500 font-serif italic max-w-[200px] text-right truncate">"{selectedCharacter.quote}"</p>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-900/20 border border-red-500/30 text-red-400 p-4 rounded mb-4 text-[11px] font-mono uppercase">
              {error}
            </div>
          )}

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto w-full space-y-6 pr-4 custom-scrollbar flex flex-col">
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "flex max-w-[85%]",
                  msg.sender === "user" ? "ml-auto" : "mr-auto"
                )}
              >
                <div className={cn(
                  "flex items-start gap-3 p-4 rounded",
                  msg.sender === "user" 
                    ? "bg-blue-500/10 border border-blue-500/20 text-white ml-auto" 
                    : "bg-zinc-900/50 border border-white/10 text-[#e5e5e5] mr-auto backdrop-blur-sm"
                )}>
                  <div className="prose prose-invert text-sm leading-relaxed break-words whitespace-pre-wrap font-sans">
                    {msg.text}
                  </div>
                </div>
              </motion.div>
            ))}
            {isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex mr-auto items-start p-4 gap-3 bg-zinc-900/30 border border-white/5 rounded"
              >
                <div className="text-gray-500 text-[10px] uppercase font-bold tracking-widest animate-pulse flex items-center gap-2">
                  <Zap className="w-3 h-3 text-blue-500" /> Transmitting...
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Form */}
          <form onSubmit={handleSubmit} className="mt-6 pt-4 border-t border-white/10 flex gap-4">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Message ${selectedCharacter.name.split(" ")[0]}...`}
              className="flex-1 bg-zinc-900/50 border border-white/10 rounded px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="px-6 sm:px-8 py-3 bg-white text-black font-bold uppercase text-xs tracking-widest hover:bg-blue-500 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center rounded"
            >
              <span className="hidden sm:inline">Send</span>
              <Send className="w-4 h-4 sm:hidden" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
