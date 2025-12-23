
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { Message } from './types';
import PokaAvatar from './components/PokaAvatar';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [streamingText, setStreamingText] = useState('');

  const chatRef = useRef<Chat | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initialize Gemini Chat
  useEffect(() => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    chatRef.current = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: "You are Poka, a friendly, intelligent, and cheerful AI insect assistant. You chat fluently in both English and Bengali (Bangla). Respond naturally in the language the user uses, or switch if appropriate. Your personality is helpful, slightly playful, and very supportive. Always use Markdown for formatting when helpful to make the conversation readable.",
      },
    });
    
    // Initial Greeting
    setMessages([{
      role: 'poka',
      text: "Hello! I'm Poka. I'm here to chat with you! How can I help you today?\n\nআপনি চাইলে আমার সাথে বাংলাতেও কথা বলতে পারেন!",
      timestamp: new Date()
    }]);
  }, []);

  // Auto-scroll to bottom on new messages or streaming updates
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamingText, isThinking]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || isThinking) return;

    const userMsg = inputText.trim();
    setInputText('');
    
    // Add user message to UI
    setMessages(prev => [...prev, { role: 'user', text: userMsg, timestamp: new Date() }]);
    
    setIsThinking(true);
    setStreamingText('');

    try {
      if (!chatRef.current) throw new Error("Chat not initialized");

      // Use streaming for a better user experience
      const streamResponse = await chatRef.current.sendMessageStream({ message: userMsg });
      let fullResponseText = '';

      for await (const chunk of streamResponse) {
        const c = chunk as GenerateContentResponse;
        const partText = c.text || '';
        fullResponseText += partText;
        setStreamingText(fullResponseText);
      }

      // Finalize the message
      setMessages(prev => [...prev, { 
        role: 'poka', 
        text: fullResponseText, 
        timestamp: new Date() 
      }]);
      setStreamingText('');
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, { 
        role: 'poka', 
        text: "I'm sorry, I ran into a bit of a bug! 🐛 Could you try saying that again?", 
        timestamp: new Date() 
      }]);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-6xl mx-auto p-4 md:p-8 bg-[#f0fdf4]">
      {/* Header */}
      <header className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-green-600 rounded-2xl flex items-center justify-center shadow-lg transform rotate-3 hover:rotate-0 transition-transform cursor-pointer">
            <span className="text-white font-black text-2xl">P</span>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Poka Chat</h1>
            <p className="text-[10px] text-green-600 font-black uppercase tracking-[0.2em]">AI Friend</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-3 text-xs font-bold text-gray-400 mr-4">
                <span className="hover:text-green-600 transition-colors">ENGLISH</span>
                <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                <span className="hover:text-green-600 transition-colors">বাংলা</span>
            </div>
            <button 
                onClick={() => setMessages([])} 
                className="text-xs font-bold text-gray-400 hover:text-red-500 transition-colors uppercase tracking-tighter"
            >
                Clear
            </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex flex-col md:flex-row gap-6 overflow-hidden">
        
        {/* Left Side: Poka Presence (Desktop only) */}
        <div className="hidden md:flex flex-1 glass rounded-[3rem] flex-col items-center justify-center p-8 shadow-2xl relative border-white/40 overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-transparent via-green-400 to-transparent opacity-30"></div>
          
          <PokaAvatar 
            isThinking={isThinking} 
            status={isThinking ? "Poka is typing..." : "Ready to chat!"} 
          />

          <div className="mt-8 text-center max-w-xs space-y-4">
            <div className="bg-white/50 px-4 py-2 rounded-2xl text-[13px] text-gray-600 border border-white/60">
                Ask me about gardening, recipes, or just say "Hello"!
            </div>
          </div>
        </div>

        {/* Right Side: Chat Interface */}
        <div className="flex-[1.5] flex flex-col gap-4 overflow-hidden relative">
          
          {/* Messages Area */}
          <div 
            ref={scrollRef} 
            className="flex-1 glass rounded-[2.5rem] p-6 shadow-xl overflow-y-auto space-y-6 scroll-smooth border-white/40 bg-white/40 backdrop-blur-md"
          >
            {messages.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center opacity-30 space-y-4">
                    <div className="w-20 h-20 border-4 border-dashed border-green-300 rounded-full animate-[spin_10s_linear_infinite]"></div>
                    <p className="font-bold text-green-800">START A CONVERSATION</p>
                </div>
            )}

            {messages.map((m, i) => (
              <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`max-w-[85%] md:max-w-[80%] p-4 rounded-3xl text-[15px] leading-relaxed shadow-sm transition-all hover:shadow-md ${
                  m.role === 'user' 
                  ? 'bg-green-600 text-white rounded-tr-none' 
                  : 'bg-white border border-green-100 text-gray-800 rounded-tl-none'
                }`}>
                  <div className="whitespace-pre-wrap">
                    {m.text}
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-2 px-1">
                  <span className={`text-[10px] font-black uppercase tracking-tighter ${m.role === 'user' ? 'text-green-700' : 'text-gray-400'}`}>
                    {m.role === 'user' ? 'You' : 'Poka'}
                  </span>
                  <span className="text-[10px] text-gray-300">•</span>
                  <span className="text-[10px] text-gray-400">
                    {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}

            {/* Streaming Message Bubble */}
            {streamingText && (
              <div className="flex flex-col items-start animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="max-w-[85%] md:max-w-[80%] p-4 rounded-3xl text-[15px] leading-relaxed shadow-sm bg-white border border-green-100 text-gray-800 rounded-tl-none">
                  <div className="whitespace-pre-wrap">
                    {streamingText}
                  </div>
                  <span className="inline-block w-2 h-4 ml-1 bg-green-500 animate-pulse align-middle rounded-sm"></span>
                </div>
              </div>
            )}
            
            {/* Thinking indicator when no text yet */}
            {isThinking && !streamingText && (
              <div className="flex items-center gap-2 p-4 bg-white/50 rounded-2xl w-max border border-white animate-pulse">
                <div className="flex gap-1.5">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-2 h-2 bg-green-600 rounded-full animate-bounce"></div>
                </div>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form 
            onSubmit={handleSend}
            className="glass rounded-full p-2 flex items-center gap-2 shadow-2xl border-white/60 focus-within:ring-4 focus-within:ring-green-400/20 transition-all bg-white/80"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Message Poka... (বাংলাতেও লিখুন)"
              className="flex-1 bg-transparent border-none focus:outline-none px-6 py-4 text-gray-700 placeholder-gray-400 font-semibold"
              disabled={isThinking}
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isThinking}
              className={`w-14 h-14 rounded-full transition-all duration-300 flex items-center justify-center ${
                !inputText.trim() || isThinking 
                ? 'bg-gray-100 text-gray-300' 
                : 'bg-green-600 text-white shadow-lg hover:bg-green-700 hover:scale-105 active:scale-95'
              }`}
            >
              {isThinking ? (
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <svg className="w-6 h-6 transform rotate-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 10l7-7m0 0l7 7m-7-7v18"></path>
                </svg>
              )}
            </button>
          </form>
        </div>
      </main>

      <footer className="mt-6 text-center">
      </footer>
    </div>
  );
};

export default App;
