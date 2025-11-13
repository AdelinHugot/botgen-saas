
import React, { useState, useEffect, useRef } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Message, Role, Chatbot } from '../types';
import { postMessage, getChatbot } from '../services/api';
import { SendIcon, BotIcon } from './icons';

interface ChatWidgetProps {
  chatbotId: string;
}

const ChatWidget: React.FC<ChatWidgetProps> = ({ chatbotId }) => {
  const [chatbot, setChatbot] = useState<Chatbot | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [visitorId, setVisitorId] = useLocalStorage<string>('visitor_id', () => `visitor_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getChatbot(chatbotId).then(bot => {
      if (bot) {
        setChatbot(bot);
        if (bot.widgetConfig.welcomeMessage) {
            setMessages([{
                id: 'welcome_msg',
                conversationId: '',
                role: Role.ASSISTANT,
                content: bot.widgetConfig.welcomeMessage,
                createdAt: new Date().toISOString()
            }]);
        }
      }
    });
  }, [chatbotId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: `temp_user_${Date.now()}`,
      conversationId: '', // Will be assigned by backend
      role: Role.USER,
      content: input,
      createdAt: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const botResponse = await postMessage(chatbotId, visitorId, input);
      setMessages(prev => [...prev, botResponse]);
    } catch (error) {
      console.error("Failed to send message:", error);
      const errorMessage: Message = {
        id: `temp_error_${Date.now()}`,
        conversationId: '',
        role: Role.ASSISTANT,
        content: "Sorry, I couldn't connect to the server. Please try again later.",
        createdAt: new Date().toISOString(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };
  
  const themeColor = chatbot?.widgetConfig?.themeColor || '#3b82f6';

  // Check if running in iframe
  const isIframe = window !== window.parent;

  // Generate a lighter shade of the theme color for backgrounds
  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : '59, 130, 246';
  };

  const rgbColor = hexToRgb(themeColor);

  return (
    <div className={`flex flex-col ${isIframe ? 'h-96 w-96 rounded-2xl' : 'h-screen'} bg-white text-gray-900 font-sans overflow-hidden shadow-2xl`}>
      {/* Header */}
      <header
        className="p-5 text-white flex items-center gap-3 flex-shrink-0 rounded-t-2xl"
        style={{
          background: `linear-gradient(135deg, ${themeColor} 0%, ${themeColor}dd 100%)`,
          boxShadow: `0 4px 12px rgba(${rgbColor}, 0.2)`
        }}
      >
        {chatbot?.widgetConfig.avatarUrl && (
          <img
            src={chatbot.widgetConfig.avatarUrl}
            alt="avatar"
            className="w-12 h-12 rounded-full object-cover border-2 border-white/30 flex-shrink-0"
          />
        )}
        <div className="flex-1 min-w-0">
          <h1 className="text-base font-bold truncate">{chatbot?.name || 'Chatbot'}</h1>
          <p className="text-xs opacity-90 truncate">{chatbot?.clientName}</p>
        </div>
      </header>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-gray-50 to-white">
        {messages.length === 0 && !isLoading && (
          <div className="flex items-center justify-center h-full text-center">
            <div>
              <BotIcon className="w-12 h-12 mx-auto mb-2" style={{ color: themeColor, opacity: 0.3 }} />
              <p className="text-sm text-gray-500">Dites quelque chose pour commencer!</p>
            </div>
          </div>
        )}

        {messages.map((msg, index) => (
          <div
            key={msg.id + index}
            className={`flex items-end gap-2 ${msg.role === Role.USER ? 'justify-end' : 'justify-start'} animate-fadeIn`}
            style={{ animation: 'fadeIn 0.3s ease-in' }}
          >
            {msg.role === Role.ASSISTANT && (
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-white"
                style={{ backgroundColor: themeColor, opacity: 0.8 }}
              >
                <BotIcon className="w-4 h-4" />
              </div>
            )}
            <div className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl ${
              msg.role === Role.USER
                ? 'text-white rounded-br-none'
                : 'bg-gray-200 text-gray-900 rounded-bl-none'
            }`}
            style={msg.role === Role.USER ? { backgroundColor: themeColor } : {}}
            >
              <p className="text-sm leading-relaxed break-words">{msg.content}</p>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-end gap-2 justify-start animate-fadeIn">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-white"
              style={{ backgroundColor: themeColor, opacity: 0.8 }}
            >
              <BotIcon className="w-4 h-4" />
            </div>
            <div className="bg-gray-200 text-gray-900 px-4 py-2.5 rounded-2xl rounded-bl-none">
              <div className="flex gap-1.5">
                <span
                  className="w-2 h-2 rounded-full animate-bounce"
                  style={{ backgroundColor: themeColor }}
                ></span>
                <span
                  className="w-2 h-2 rounded-full animate-bounce"
                  style={{ backgroundColor: themeColor, animationDelay: '0.2s' }}
                ></span>
                <span
                  className="w-2 h-2 rounded-full animate-bounce"
                  style={{ backgroundColor: themeColor, animationDelay: '0.4s' }}
                ></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-gray-200 bg-white flex-shrink-0">
        <form onSubmit={handleSend} className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Votre message..."
            className="flex-1 bg-gray-100 border border-gray-300 rounded-full py-2.5 px-4 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:border-transparent transition-all"
            style={{ '--tw-ring-color': themeColor } as React.CSSProperties}
            disabled={isLoading}
          />
          <button
            type="submit"
            className="p-2.5 rounded-full text-white transition-all transform hover:scale-110 active:scale-95 disabled:opacity-50 disabled:scale-100 flex-shrink-0"
            style={{ backgroundColor: themeColor }}
            disabled={isLoading || !input.trim()}
            title="Envoyer"
          >
            <SendIcon className="w-5 h-5" />
          </button>
        </form>
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-in;
        }
      `}</style>
    </div>
  );
};

export default ChatWidget;
