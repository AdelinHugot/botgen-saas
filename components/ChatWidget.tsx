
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
  
  const themeColor = chatbot?.widgetConfig?.themeColor || '#374151';

  // Check if running in iframe
  const isIframe = window !== window.parent;

  return (
    <div className={`flex flex-col ${isIframe ? 'h-96 w-96 rounded-lg shadow-2xl' : 'h-screen'} bg-gray-800 text-white font-sans overflow-hidden`}>
      <header className="p-4 text-white shadow-md flex items-center gap-4 flex-shrink-0" style={{ backgroundColor: themeColor }}>
        {chatbot?.widgetConfig.avatarUrl && <img src={chatbot.widgetConfig.avatarUrl} alt="avatar" className="w-10 h-10 rounded-full object-cover" />}
        <div className="flex-1">
            <h1 className="text-lg font-bold">{chatbot?.name || 'Chatbot'}</h1>
            <p className="text-sm opacity-80">{chatbot?.clientName}</p>
        </div>
      </header>

      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {messages.map((msg, index) => (
          <div key={msg.id + index} className={`flex items-end gap-2 ${msg.role === Role.USER ? 'justify-end' : 'justify-start'}`}>
            {msg.role === Role.ASSISTANT && (
                <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center flex-shrink-0">
                   <BotIcon className="w-5 h-5 text-gray-400" />
                </div>
            )}
            <div className={`max-w-xs md:max-w-md p-3 rounded-lg ${msg.role === Role.USER ? 'bg-blue-600 rounded-br-none' : 'bg-gray-700 rounded-bl-none'}`}>
              <p className="text-sm">{msg.content}</p>
            </div>
          </div>
        ))}
        {isLoading && (
            <div className="flex items-end gap-2 justify-start">
                <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center flex-shrink-0">
                   <BotIcon className="w-5 h-5 text-gray-400" />
                </div>
                <div className="max-w-xs md:max-w-md p-3 rounded-lg bg-gray-700 rounded-bl-none">
                    <div className="flex gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-gray-400 animate-pulse delay-0"></span>
                        <span className="w-2 h-2 rounded-full bg-gray-400 animate-pulse delay-150"></span>
                        <span className="w-2 h-2 rounded-full bg-gray-400 animate-pulse delay-300"></span>
                    </div>
                </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-gray-700">
        <form onSubmit={handleSend} className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 bg-gray-700 border border-gray-600 rounded-full py-2 px-4 text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800"
            style={{'--tw-ring-color': themeColor} as React.CSSProperties}
            disabled={isLoading}
          />
          <button type="submit" className="p-3 rounded-full text-white transition-colors disabled:opacity-50" style={{ backgroundColor: themeColor }} disabled={isLoading || !input.trim()}>
            <SendIcon className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatWidget;
