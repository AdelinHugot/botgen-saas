
import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChatLauncher } from '../components/ChatLauncher';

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

  // Return empty page with launcher as floating bubble
  return (
    <div className="w-full h-screen bg-transparent">
      <ChatLauncher chatbotId={botId} />
    </div>
  );
};

export default WidgetPage;
