import { supabase } from './supabase';

const BUCKET_NAME = 'bot-avatars';

// Create bucket if it doesn't exist (run once)
export const ensureBucketExists = async () => {
  try {
    // Try to list files to check if bucket exists
    await supabase.storage.from(BUCKET_NAME).list();
  } catch (error: any) {
    if (error.message.includes('not found')) {
      // Create the bucket
      await supabase.storage.createBucket(BUCKET_NAME, {
        public: true,
        fileSizeLimit: 5242880, // 5MB
      });
    }
  }
};

export const uploadAvatar = async (file: File, userId: string): Promise<string> => {
  try {
    // Ensure bucket exists
    await ensureBucketExists();

    // Generate unique filename
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}/${Date.now()}.${fileExt}`;

    // Upload file
    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(fileName, file, { upsert: false });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      throw uploadError;
    }

    // Get public URL
    const { data } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(fileName);

    return data.publicUrl;
  } catch (error) {
    console.error('Error uploading avatar:', error);
    throw error;
  }
};

export const deleteAvatar = async (avatarUrl: string) => {
  try {
    // Extract file path from URL
    const url = new URL(avatarUrl);
    const pathParts = url.pathname.split('/');
    // URL format: /storage/v1/object/public/bot-avatars/userId/timestamp.ext
    const filePath = pathParts.slice(-2).join('/');

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([filePath]);

    if (error) {
      console.error('Delete error:', error);
      throw error;
    }
  } catch (error) {
    console.error('Error deleting avatar:', error);
    throw error;
  }
};
