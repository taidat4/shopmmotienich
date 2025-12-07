"use client";
import { Bot, X } from 'lucide-react';
import { useChatContext } from '../contexts/ChatContext';
import AIChatWidget from './AIChatWidget';

export default function AIChatButton() {
  const { isOpen, openChat, closeChat } = useChatContext();

  return (
    <>
      {/* AI Chat Button - Góc phải dưới, cố định */}
      <button
        onClick={() => isOpen ? closeChat() : openChat()}
        className="fixed bottom-20 right-6 z-[9999] bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-full p-4 shadow-xl transition-all duration-300 transform hover:scale-110 animate-bounce hover:animate-none"
        title="Trợ lý AI"
      >
        {isOpen ? <X size={30} /> : <Bot size={28} />}
        {!isOpen && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-ping"></span>
        )}
        {!isOpen && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></span>
        )}
      </button>

      {/* AI Chat Widget - Luôn mount, chỉ ẩn/hiện bằng CSS để giữ state */}
      <AIChatWidget 
        isVisible={isOpen} 
        onClose={closeChat} 
      />
    </>
  );
}
