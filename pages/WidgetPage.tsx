
import React from 'react';
import { useSearchParams } from 'react-router-dom';
import ChatWidget from '../components/ChatWidget';

const WidgetPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const botId = searchParams.get('bot');

  if (!botId) {
    return (
      <div className="flex items-center justify-center h-screen bg-red-900 text-white p-4">
        <p>Error: Chatbot ID is missing. Please provide a 'bot' query parameter.</p>
      </div>
    );
  }

  return <ChatWidget chatbotId={botId} />;
};

export default WidgetPage;
