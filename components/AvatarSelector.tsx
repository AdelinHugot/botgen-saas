import React, { useState } from 'react';
import { uploadAvatar } from '../services/storage';
import { useAuth } from '../contexts/AuthContext';
import { fr } from '../i18n/fr';

interface AvatarSelectorProps {
  currentAvatar: string;
  onAvatarChange: (url: string) => void;
}

// Predefined avatar templates
const AVATAR_TEMPLATES = [
  {
    id: 'bot-1',
    name: 'Bot Blue',
    url: 'https://api.dicebear.com/7.x/bottts/svg?seed=botblue',
  },
  {
    id: 'bot-2',
    name: 'Bot Purple',
    url: 'https://api.dicebear.com/7.x/bottts/svg?seed=botpurple',
  },
  {
    id: 'bot-3',
    name: 'Bot Green',
    url: 'https://api.dicebear.com/7.x/bottts/svg?seed=botgreen',
  },
  {
    id: 'bot-4',
    name: 'Bot Orange',
    url: 'https://api.dicebear.com/7.x/bottts/svg?seed=botorange',
  },
  {
    id: 'smile-1',
    name: 'Smile 1',
    url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=smile1',
  },
  {
    id: 'smile-2',
    name: 'Smile 2',
    url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=smile2',
  },
  {
    id: 'smile-3',
    name: 'Smile 3',
    url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=smile3',
  },
  {
    id: 'robot-1',
    name: 'Robot 1',
    url: 'https://api.dicebear.com/7.x/lorelei/svg?seed=robot1',
  },
];

export const AvatarSelector: React.FC<AvatarSelectorProps> = ({ currentAvatar, onAvatarChange }) => {
  const { user } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [showTemplates, setShowTemplates] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user?.id) return;

    setIsUploading(true);
    setError('');

    try {
      const url = await uploadAvatar(file, user.id);
      onAvatarChange(url);
    } catch (err: any) {
      setError(err.message || 'Failed to upload image');
    } finally {
      setIsUploading(false);
    }
  };

  const handleTemplateSelect = (templateUrl: string) => {
    onAvatarChange(templateUrl);
    setShowTemplates(false);
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-3">{fr.avatar.preview}</label>

        {/* Current Avatar Preview */}
        {currentAvatar && (
          <div className="mb-4">
            <p className="text-xs text-gray-400 mb-2">{fr.avatar.preview}</p>
            <div className="w-20 h-20 rounded-lg overflow-hidden border border-gray-600 bg-gray-700 flex items-center justify-center">
              <img
                src={currentAvatar}
                alt="Current avatar"
                className="w-full h-full object-cover"
                onError={() => {
                  // Fallback if image fails to load
                }}
              />
            </div>
          </div>
        )}

        {/* Upload Button */}
        <div className="flex gap-2 mb-4">
          <label className="relative flex items-center justify-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg cursor-pointer transition-colors">
            {isUploading ? fr.avatar.uploading : fr.avatar.upload}
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              disabled={isUploading}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={() => setShowTemplates(!showTemplates)}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white font-medium rounded-lg transition-colors"
          >
            {showTemplates ? fr.avatar.hide_templates : fr.avatar.browse_templates}
          </button>
        </div>

        {error && (
          <div className="p-3 bg-red-900/20 border border-red-700 rounded-lg text-red-400 text-sm mb-4">
            {error}
          </div>
        )}

        {/* Templates Grid */}
        {showTemplates && (
          <div>
            <p className="text-xs text-gray-400 mb-3">{fr.avatar.templates_title}</p>
            <div className="grid grid-cols-4 gap-3">
              {AVATAR_TEMPLATES.map(template => (
                <button
                  key={template.id}
                  onClick={() => handleTemplateSelect(template.url)}
                  className={`group relative w-full aspect-square rounded-lg border-2 transition-all overflow-hidden ${
                    currentAvatar === template.url
                      ? 'border-blue-500 bg-blue-500/10'
                      : 'border-gray-600 hover:border-gray-500 bg-gray-700/50'
                  }`}
                  title={template.name}
                >
                  <img
                    src={template.url}
                    alt={template.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                    <span className="text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity text-center px-1">
                      {template.name}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* URL Input (fallback) */}
      <div>
        <label htmlFor="avatarUrlInput" className="block text-xs text-gray-400 mb-2">
          {fr.avatar.paste_url}
        </label>
        <input
          id="avatarUrlInput"
          type="url"
          value={currentAvatar}
          onChange={e => onAvatarChange(e.target.value)}
          placeholder={fr.avatar.paste_placeholder}
          className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>
    </div>
  );
};
