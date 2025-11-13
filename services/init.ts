import { supabase } from './supabase';

// Initialize buckets on app startup
export const initializeStorage = async () => {
  try {
    // Try to list files in the bot-avatars bucket
    await supabase.storage.from('bot-avatars').list();
  } catch (error: any) {
    if (error.message.includes('not found')) {
      try {
        // Create the bucket
        await supabase.storage.createBucket('bot-avatars', {
          public: true,
          fileSizeLimit: 5242880, // 5MB
        });
        console.log('bot-avatars bucket created successfully');
      } catch (createError) {
        console.error('Failed to create bot-avatars bucket:', createError);
      }
    }
  }
};
