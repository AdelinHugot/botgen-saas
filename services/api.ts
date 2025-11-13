import { supabase } from './supabase';
import { Chatbot, Conversation, Message, Role } from '../types';

// --- CHATBOTS ---

export const getChatbots = async (): Promise<Chatbot[]> => {
  const { data, error } = await supabase
    .from('chatbots')
    .select(`
      id,
      name,
      client_name,
      webhook_url,
      theme_color,
      avatar_url,
      welcome_message,
      created_at,
      updated_at,
      conversations (count)
    `)
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('Error fetching chatbots:', error);
    throw error;
  }

  return (data || []).map(bot => ({
    id: bot.id,
    name: bot.name,
    clientName: bot.client_name,
    webhookUrl: bot.webhook_url,
    widgetConfig: {
      themeColor: bot.theme_color || '#3b82f6',
      avatarUrl: bot.avatar_url || '',
      welcomeMessage: bot.welcome_message || '',
    },
    createdAt: bot.created_at,
    updatedAt: bot.updated_at,
    conversationCount: bot.conversations?.[0]?.count || 0,
  }));
};

export const getChatbot = async (id: string): Promise<Chatbot | undefined> => {
  const { data, error } = await supabase
    .from('chatbots')
    .select(`
      id,
      name,
      client_name,
      webhook_url,
      theme_color,
      avatar_url,
      welcome_message,
      created_at,
      updated_at,
      conversations (count)
    `)
    .eq('id', id)
    .single();

  if (error && error.code !== 'PGRST116') { // PGRST116 = no rows found
    console.error('Error fetching chatbot:', error);
    throw error;
  }

  if (!data) return undefined;

  return {
    id: data.id,
    name: data.name,
    clientName: data.client_name,
    webhookUrl: data.webhook_url,
    widgetConfig: {
      themeColor: data.theme_color || '#3b82f6',
      avatarUrl: data.avatar_url || '',
      welcomeMessage: data.welcome_message || '',
    },
    createdAt: data.created_at,
    updatedAt: data.updated_at,
    conversationCount: data.conversations?.[0]?.count || 0,
  };
};

export const createChatbot = async (
  data: Omit<Chatbot, 'id' | 'createdAt' | 'updatedAt'>
): Promise<Chatbot> => {
  const { data: newBot, error } = await supabase
    .from('chatbots')
    .insert({
      name: data.name,
      client_name: data.clientName,
      webhook_url: data.webhookUrl,
      theme_color: data.widgetConfig.themeColor,
      avatar_url: data.widgetConfig.avatarUrl,
      welcome_message: data.widgetConfig.welcomeMessage,
      user_id: (await supabase.auth.getUser()).data.user?.id,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating chatbot:', error);
    throw error;
  }

  return {
    id: newBot.id,
    name: newBot.name,
    clientName: newBot.client_name,
    webhookUrl: newBot.webhook_url,
    widgetConfig: {
      themeColor: newBot.theme_color,
      avatarUrl: newBot.avatar_url,
      welcomeMessage: newBot.welcome_message,
    },
    createdAt: newBot.created_at,
    updatedAt: newBot.updated_at,
  };
};

export const updateChatbot = async (
  id: string,
  data: Partial<Chatbot>
): Promise<Chatbot | undefined> => {
  const updateData: any = {};

  if (data.name) updateData.name = data.name;
  if (data.clientName) updateData.client_name = data.clientName;
  if (data.webhookUrl) updateData.webhook_url = data.webhookUrl;
  if (data.widgetConfig?.themeColor) updateData.theme_color = data.widgetConfig.themeColor;
  if (data.widgetConfig?.avatarUrl) updateData.avatar_url = data.widgetConfig.avatarUrl;
  if (data.widgetConfig?.welcomeMessage) updateData.welcome_message = data.widgetConfig.welcomeMessage;
  updateData.updated_at = new Date().toISOString();

  const { data: updatedBot, error } = await supabase
    .from('chatbots')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating chatbot:', error);
    throw error;
  }

  if (!updatedBot) return undefined;

  return {
    id: updatedBot.id,
    name: updatedBot.name,
    clientName: updatedBot.client_name,
    webhookUrl: updatedBot.webhook_url,
    widgetConfig: {
      themeColor: updatedBot.theme_color,
      avatarUrl: updatedBot.avatar_url,
      welcomeMessage: updatedBot.welcome_message,
    },
    createdAt: updatedBot.created_at,
    updatedAt: updatedBot.updated_at,
  };
};

export const deleteChatbot = async (id: string): Promise<{ success: boolean }> => {
  const { error } = await supabase
    .from('chatbots')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting chatbot:', error);
    throw error;
  }

  return { success: true };
};

// --- CONVERSATIONS ---

export const getConversationsForBot = async (chatbotId: string): Promise<Conversation[]> => {
  const { data, error } = await supabase
    .from('conversations')
    .select(`
      id,
      chatbot_id,
      visitor_id,
      created_at,
      updated_at,
      messages (
        id,
        conversation_id,
        role,
        content,
        created_at
      )
    `)
    .eq('chatbot_id', chatbotId)
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('Error fetching conversations:', error);
    throw error;
  }

  return (data || []).map(conv => ({
    id: conv.id,
    chatbotId: conv.chatbot_id,
    visitorId: conv.visitor_id,
    createdAt: conv.created_at,
    updatedAt: conv.updated_at,
    messages: (conv.messages || []).map(msg => ({
      id: msg.id,
      conversationId: msg.conversation_id,
      role: msg.role as Role,
      content: msg.content,
      createdAt: msg.created_at,
    })),
  }));
};

export const getConversation = async (id: string): Promise<Conversation | undefined> => {
  const { data, error } = await supabase
    .from('conversations')
    .select(`
      id,
      chatbot_id,
      visitor_id,
      created_at,
      updated_at,
      messages (
        id,
        conversation_id,
        role,
        content,
        created_at
      )
    `)
    .eq('id', id)
    .single();

  if (error && error.code !== 'PGRST116') {
    console.error('Error fetching conversation:', error);
    throw error;
  }

  if (!data) return undefined;

  return {
    id: data.id,
    chatbotId: data.chatbot_id,
    visitorId: data.visitor_id,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
    messages: (data.messages || []).map(msg => ({
      id: msg.id,
      conversationId: msg.conversation_id,
      role: msg.role as Role,
      content: msg.content,
      createdAt: msg.created_at,
    })),
  };
};

// --- MESSAGING ---

export const postMessage = async (
  chatbotId: string,
  visitorId: string,
  content: string
): Promise<Message> => {
  // Find or create conversation
  let conversation: any;
  const { data: existingConv } = await supabase
    .from('conversations')
    .select('*')
    .eq('chatbot_id', chatbotId)
    .eq('visitor_id', visitorId)
    .single();

  if (!existingConv) {
    const { data: newConv, error: convError } = await supabase
      .from('conversations')
      .insert({
        chatbot_id: chatbotId,
        visitor_id: visitorId,
      })
      .select()
      .single();

    if (convError) throw convError;
    conversation = newConv;
  } else {
    conversation = existingConv;
  }

  // Insert user message
  const { data: userMsg, error: userMsgError } = await supabase
    .from('messages')
    .insert({
      conversation_id: conversation.id,
      role: 'user',
      content,
    })
    .select()
    .single();

  if (userMsgError) throw userMsgError;

  // Update conversation timestamp
  await supabase
    .from('conversations')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', conversation.id);

  // Fetch the chatbot to get webhook URL
  const { data: bot } = await supabase
    .from('chatbots')
    .select('webhook_url')
    .eq('id', chatbotId)
    .single();

  // Call N8N webhook to get bot response
  let botResponseContent = `This is a simulated response to "${content}". The N8N webhook for chatbot ${chatbotId} would process this.`;

  if (bot?.webhook_url) {
    try {
      const webhookResponse = await fetch(bot.webhook_url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: content,
          conversationId: conversation.id,
          visitorId,
        }),
      });

      if (webhookResponse.ok) {
        const result = await webhookResponse.json();
        botResponseContent = result.message || result.response || botResponseContent;
      }
    } catch (error) {
      console.error('Error calling N8N webhook:', error);
      // Fall back to default message
    }
  }

  // Insert bot response message
  const { data: botMsg, error: botMsgError } = await supabase
    .from('messages')
    .insert({
      conversation_id: conversation.id,
      role: 'assistant',
      content: botResponseContent,
    })
    .select()
    .single();

  if (botMsgError) throw botMsgError;

  // Update conversation timestamp again
  await supabase
    .from('conversations')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', conversation.id);

  return {
    id: botMsg.id,
    conversationId: botMsg.conversation_id,
    role: botMsg.role as Role,
    content: botMsg.content,
    createdAt: botMsg.created_at,
  };
};
