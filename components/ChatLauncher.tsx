import React, { useState, useEffect } from 'react';
import ChatWidget from './ChatWidget';
import { SendIcon } from './icons';

interface ChatLauncherProps {
  chatbotId: string;
}

export const ChatLauncher: React.FC<ChatLauncherProps> = ({ chatbotId }) => {
  const [isOpen, setIsOpen] = useState(false);

  // Update parent window pointer-events based on chat state
  useEffect(() => {
    if (window.parent !== window) {
      // Set pointer-events on parent iframe element
      const script = `
        (function() {
          const iframes = document.querySelectorAll('iframe');
          iframes.forEach(iframe => {
            if (iframe.src && iframe.src.includes('botgen')) {
              iframe.style.pointerEvents = '${isOpen ? 'auto' : 'none'}';
            }
          });
        })();
      `;
      window.parent.postMessage(
        {
          type: 'BOTGEN_POINTER_EVENTS',
          pointerEvents: isOpen ? 'auto' : 'none'
        },
        '*'
      );
    }
  }, [isOpen]);

  const handleLauncherHover = () => {
    if (window.parent !== window) {
      window.parent.postMessage(
        {
          type: 'BOTGEN_POINTER_EVENTS',
          pointerEvents: 'auto'
        },
        '*'
      );
    }
  };

  return (
    <>
      {/* Launcher Button - Fixed bubble */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          onMouseEnter={handleLauncherHover}
          className="fixed bottom-6 right-6 z-40 group"
          title="Ouvrir le chat"
          aria-label="Ouvrir le chat"
        >
          {/* Animated background circle */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-r animate-pulse"
            style={{
              background: `linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)`,
              animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
            }}
          ></div>

          {/* Button content */}
          <div className="relative w-14 h-14 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center text-white shadow-lg hover:shadow-xl transition-all transform hover:scale-110 active:scale-95">
            <SendIcon className="w-6 h-6" style={{ transform: 'rotate(-45deg)' }} />
          </div>

          {/* Label */}
          <div className="absolute bottom-0 right-16 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            Chat avec nous
            <div className="absolute top-1/2 -right-1 transform -translate-y-1/2 w-0 h-0 border-l-4 border-t-4 border-b-4 border-l-gray-900 border-t-transparent border-b-transparent"></div>
          </div>
        </button>
      )}

      {/* Modal Chat */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/30 z-40 transition-opacity"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          ></div>

          {/* Modal Container */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <div className="pointer-events-auto relative w-full max-w-sm h-[600px] rounded-2xl shadow-2xl overflow-hidden bg-white transform transition-all animate-in fade-in zoom-in-95 duration-300">
              {/* Close button */}
              <button
                onClick={() => setIsOpen(false)}
                className="absolute top-4 right-4 z-50 p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
                aria-label="Fermer le chat"
                title="Fermer"
              >
                <svg
                  className="w-5 h-5 text-gray-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>

              {/* Chat Widget */}
              <ChatWidget chatbotId={chatbotId} />
            </div>
          </div>
        </>
      )}

      <style>{`
        @keyframes in {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-in {
          animation: in 0.3s ease-out;
        }
      `}</style>
    </>
  );
};
