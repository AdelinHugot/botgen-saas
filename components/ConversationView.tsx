
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Conversation, Message, Role } from '../types';
import { getConversation } from '../services/api';
import { BotIcon, UserIcon, DownloadIcon, ChevronLeftIcon } from './icons';

interface ConversationViewProps {
  conversationId?: string;
}

const ConversationView: React.FC<ConversationViewProps> = ({ conversationId }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const finalId = conversationId || id;
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (finalId) {
      getConversation(finalId).then(data => {
        if (data) {
          setConversation(data);
        }
        setLoading(false);
      });
    }
  }, [finalId]);

  const downloadAsJson = () => {
    if (!conversation) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(conversation.messages, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `conversation_${conversation.id}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const downloadAsCsv = () => {
    if (!conversation || conversation.messages.length === 0) return;
    const headers = "id,role,content,createdAt\n";
    const csvContent = conversation.messages.map(m =>
      `"${m.id}","${m.role}","${m.content.replace(/"/g, '""')}","${m.createdAt}"`
    ).join("\n");
    
    const dataStr = "data:text/csv;charset=utf-8," + encodeURIComponent(headers + csvContent);
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `conversation_${conversation.id}.csv`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  if (loading) return <div>Loading conversation...</div>;
  if (!conversation) return <div>Conversation not found.</div>;

  return (
    <div>
        <Link to={`/chatbots/${conversation.chatbotId}`} className="flex items-center gap-2 text-blue-400 hover:underline mb-4">
            <ChevronLeftIcon /> Back to Chatbot
        </Link>
        <div className="flex justify-between items-center mb-6">
            <div>
                <h1 className="text-3xl font-bold">Conversation Details</h1>
                <p className="font-mono text-sm text-gray-400">Visitor ID: {conversation.visitorId}</p>
            </div>
            <div className="flex gap-2">
                <button onClick={downloadAsJson} className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg flex items-center gap-2">
                    <DownloadIcon /> JSON
                </button>
                <button onClick={downloadAsCsv} className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg flex items-center gap-2">
                    <DownloadIcon /> CSV
                </button>
            </div>
        </div>

        <div className="bg-gray-800 p-4 rounded-lg shadow-lg">
            <div className="space-y-4">
                {conversation.messages.map(message => (
                    <MessageBubble key={message.id} message={message} />
                ))}
            </div>
        </div>
    </div>
  );
};

const MessageBubble: React.FC<{ message: Message }> = ({ message }) => {
    const isUser = message.role === Role.USER;
    return (
        <div className={`flex items-start gap-3 ${isUser ? 'justify-end' : ''}`}>
            {!isUser && (
                <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center flex-shrink-0">
                    <BotIcon className="w-5 h-5 text-gray-400" />
                </div>
            )}
            <div className={`max-w-md p-3 rounded-lg ${isUser ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-200'}`}>
                <p className="text-sm">{message.content}</p>
                <p className={`text-xs mt-2 ${isUser ? 'text-blue-200' : 'text-gray-400'}`}>{new Date(message.createdAt).toLocaleTimeString()}</p>
            </div>
             {isUser && (
                <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center flex-shrink-0">
                    <UserIcon className="w-5 h-5 text-gray-400" />
                </div>
            )}
        </div>
    );
}

export default ConversationView;
