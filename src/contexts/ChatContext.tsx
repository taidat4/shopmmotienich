"use client";
import { createContext, useContext, useState, useCallback, ReactNode } from 'react';

interface ChatContextType {
  isOpen: boolean;
  autoMessage: string | null;
  openChat: () => void;
  closeChat: () => void;
  openChatWithMessage: (message: string) => void;
  clearAutoMessage: () => void;
  adminMode: boolean;
  setAdminMode: (mode: boolean) => void;
}

const ChatContext = createContext<ChatContextType | null>(null);

export function ChatProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [autoMessage, setAutoMessage] = useState<string | null>(null);
  const [adminMode, setAdminMode] = useState(false);

  const openChat = useCallback(() => {
    setIsOpen(true);
  }, []);

  const closeChat = useCallback(() => {
    setIsOpen(false);
  }, []);

  const openChatWithMessage = useCallback((message: string) => {
    setAutoMessage(message);
    setIsOpen(true);
    // Nếu là "Chat với admin" thì bật admin mode
    if (message.toLowerCase().includes('chat với admin') || message.toLowerCase().includes('chat voi admin')) {
      setAdminMode(true);
    }
  }, []);

  const clearAutoMessage = useCallback(() => {
    setAutoMessage(null);
  }, []);

  return (
    <ChatContext.Provider value={{
      isOpen,
      autoMessage,
      openChat,
      closeChat,
      openChatWithMessage,
      clearAutoMessage,
      adminMode,
      setAdminMode
    }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChatContext() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChatContext must be used within ChatProvider');
  }
  return context;
}






















