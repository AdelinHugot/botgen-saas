
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Chatbot, WidgetConfig } from '../types';
import { createChatbot, getChatbot, updateChatbot } from '../services/api';
import { ChevronLeftIcon } from './icons';
import { AvatarSelector } from './AvatarSelector';
import { fr } from '../i18n/fr';

interface ChatbotFormProps {
  chatbotId?: string;
}

const ChatbotForm: React.FC<ChatbotFormProps> = ({ chatbotId }) => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [clientName, setClientName] = useState('');
  const [webhookUrl, setWebhookUrl] = useState('');
  const [widgetConfig, setWidgetConfig] = useState<WidgetConfig>({
    themeColor: '#3b82f6',
    avatarUrl: '',
    welcomeMessage: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditing = !!chatbotId;

  useEffect(() => {
    if (isEditing) {
      getChatbot(chatbotId).then(bot => {
        if (bot) {
          setName(bot.name);
          setClientName(bot.clientName);
          setWebhookUrl(bot.webhookUrl);
          setWidgetConfig(bot.widgetConfig);
        }
      });
    }
  }, [chatbotId, isEditing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const chatbotData = { name, clientName, webhookUrl, widgetConfig };

    try {
      if (isEditing) {
        await updateChatbot(chatbotId, chatbotData);
        navigate(`/chatbots/${chatbotId}`);
      } else {
        const newBot = await createChatbot(chatbotData);
        navigate(`/chatbots/${newBot.id}`);
      }
    } catch (error) {
      console.error("Failed to save chatbot", error);
      alert("An error occurred. Please try again.");
      setIsSubmitting(false);
    }
  };

  const handleWidgetConfigChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setWidgetConfig(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div>
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-blue-400 hover:underline mb-4">
        <ChevronLeftIcon /> {fr.form.back_btn}
      </button>
      <h1 className="text-3xl font-bold mb-6">{isEditing ? fr.form.edit_title : fr.form.create_title}</h1>
      <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg space-y-4">
          <h2 className="text-xl font-semibold border-b border-gray-700 pb-2">{fr.form.core_config}</h2>
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-300">{fr.form.chatbot_name}</label>
            <input id="name" name="name" value={name} onChange={e => setName(e.target.value)} required className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <div>
            <label htmlFor="clientName" className="block text-sm font-medium text-gray-300">{fr.form.client_name}</label>
            <input id="clientName" name="clientName" value={clientName} onChange={e => setClientName(e.target.value)} required className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <div>
            <label htmlFor="webhookUrl" className="block text-sm font-medium text-gray-300">{fr.form.webhook_url}</label>
            <input id="webhookUrl" name="webhookUrl" value={webhookUrl} onChange={e => setWebhookUrl(e.target.value)} type="url" required className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
          </div>
        </div>

        <div className="bg-gray-800 p-6 rounded-lg shadow-lg space-y-4">
          <h2 className="text-xl font-semibold border-b border-gray-700 pb-2">{fr.form.widget_design}</h2>
          <div>
            <label htmlFor="themeColor" className="block text-sm font-medium text-gray-300">{fr.form.theme_color}</label>
            <input id="themeColor" name="themeColor" value={widgetConfig.themeColor} onChange={handleWidgetConfigChange} type="color" className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <AvatarSelector
            currentAvatar={widgetConfig.avatarUrl}
            onAvatarChange={(url) => setWidgetConfig(prev => ({ ...prev, avatarUrl: url }))}
          />
          <div>
            <label htmlFor="welcomeMessage" className="block text-sm font-medium text-gray-300">{fr.form.welcome_message}</label>
            <textarea id="welcomeMessage" name="welcomeMessage" value={widgetConfig.welcomeMessage} onChange={handleWidgetConfigChange} rows={3} className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500"></textarea>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={isSubmitting} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg disabled:bg-gray-500 disabled:cursor-not-allowed">
            {isSubmitting ? fr.form.saving_btn : fr.form.save_btn}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatbotForm;
