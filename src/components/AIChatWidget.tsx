"use client";
import { X, Send, Bot, User, RefreshCcw, Check, CheckCheck, Image, Paperclip, Smile, Download, FileText, LogIn } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useChatContext } from '../contexts/ChatContext';
import EmojiPicker from './EmojiPicker';

interface FileAttachment {
  name: string;
  url: string;
  type: string;
  size: number;
  isImage: boolean;
}

interface Message {
  id: string;
  text: string;
  isBot: boolean;
  timestamp: Date;
  status?: 'sending' | 'sent' | 'delivered' | 'seen';
  file?: FileAttachment; // File đính kèm
}

interface AIChatWidgetProps {
  isVisible: boolean;
  onClose?: () => void;
}

// Tạo hoặc lấy sessionId từ localStorage (dựa trên username)
function getOrCreateSessionId(): string {
  if (typeof window === 'undefined') {
    return `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // Lấy username từ localStorage
  const username = localStorage.getItem('user');
  
  if (username && username !== 'admin') {
    // Nếu đã đăng nhập, dùng username làm sessionId
    return `user_${username}`;
  }
  
  // Nếu chưa đăng nhập, tạo session cho khách
  let sessionId = localStorage.getItem('ai_chat_session_id');
  if (!sessionId) {
    sessionId = `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('ai_chat_session_id', sessionId);
  }
  return sessionId;
}

// Lấy tên hiển thị của user
function getDisplayName(): string {
  if (typeof window === 'undefined') return 'Khách';
  const username = localStorage.getItem('user');
  return username && username !== 'admin' ? username : 'Khách';
}

export default function AIChatWidget({ isVisible, onClose }: AIChatWidgetProps) {
  const router = useRouter();
  const { autoMessage, clearAutoMessage, adminMode, setAdminMode } = useChatContext();
  
  const [sessionId, setSessionId] = useState<string>('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Ui chào anh/chị yêu~ 💕\n\nEm là trợ lý dễ thương của Shop MMO Tiện Ích nè! 🌸\n\nEm có thể giúp anh/chị:\n• Tư vấn sản phẩm xịn xò ✨\n• Giải thích giá cả, so sánh gói\n• Hỗ trợ bảo hành fulltime\n• Tâm sự chuyện trời đất 🤭\n\nAnh/chị cần gì cứ nói em nha~ 🥰',
      isBot: true,
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isAdminChatMode, setIsAdminChatMode] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  // Xử lý upload file
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, isImage: boolean = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset input
    e.target.value = '';

    setIsUploading(true);
    
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        // Tạo message với file đính kèm
        const fileMessage: Message = {
          id: Date.now().toString(),
          text: isImage ? '📷 Đã gửi hình ảnh' : `📎 ${file.name}`,
          isBot: false,
          timestamp: new Date(),
          status: 'sending',
          file: data.file
        };

        setMessages(prev => [...prev, fileMessage]);

        // Gửi thông tin file đến admin nếu đang ở admin mode
        if (isAdminChatMode) {
          // Gửi [IMAGE] cho ảnh, [FILE] cho file khác
          const messageText = data.file.isImage 
            ? `[IMAGE] ${data.file.url}` 
            : `[FILE] ${data.file.url} - ${file.name}`;
          const success = await sendToAdmin(sessionId, messageText);
          setMessages(prev => prev.map(msg =>
            msg.id === fileMessage.id
              ? { ...msg, status: success ? 'delivered' : 'sent' }
              : msg
          ));
        } else {
          setMessages(prev => prev.map(msg =>
            msg.id === fileMessage.id ? { ...msg, status: 'seen' } : msg
          ));
        }
      } else {
        alert('Lỗi upload: ' + data.error);
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Lỗi upload file');
    } finally {
      setIsUploading(false);
    }
  };

  // Thêm emoji vào input
  const handleEmojiSelect = (emoji: string) => {
    setInputText(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  // Khởi tạo sessionId và kiểm tra đăng nhập khi component mount
  useEffect(() => {
    const username = localStorage.getItem('user');
    setIsLoggedIn(!!username && username !== '');
    setSessionId(getOrCreateSessionId());
  }, [isVisible]);

  // Xử lý auto message từ context (khi bấm "CHAT VỚI SHOP")
  useEffect(() => {
    if (autoMessage && isVisible && sessionId) {
      // Delay một chút để UI kịp render
      const timer = setTimeout(() => {
        handleAutoSend(autoMessage);
        clearAutoMessage();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [autoMessage, isVisible, sessionId]);

  // Polling để check tin nhắn mới từ admin
  useEffect(() => {
    if (isAdminChatMode && sessionId) {
      // Start polling
      pollingRef.current = setInterval(async () => {
        try {
          const response = await fetch(`/api/admin-chat/poll?sessionId=${sessionId}`);
          const data = await response.json();
          
          if (data.success) {
            // Cập nhật trạng thái tin nhắn dựa trên admin đã xem chưa
            if (data.allMessagesSeen) {
              // Admin đã xem tất cả tin nhắn -> đổi thành "seen"
              setMessages(prev => prev.map(msg => 
                !msg.isBot && msg.status !== 'seen' ? { ...msg, status: 'seen' as const } : msg
              ));
            }
            
            // Thêm tin nhắn mới từ admin
            if (data.hasNewMessages) {
              data.messages.forEach((msg: any) => {
                setMessages(prev => {
                  // Check if message already exists
                  if (prev.some(m => m.id === msg.id)) return prev;
                  
                  // Parse [IMAGE] và [FILE] format
                  let file: FileAttachment | undefined = undefined;
                  let text = msg.text;
                  
                  if (text.startsWith('[IMAGE] ')) {
                    const imageUrl = text.replace('[IMAGE] ', '');
                    file = {
                      name: 'Hình ảnh',
                      url: imageUrl,
                      type: 'image/jpeg',
                      size: 0,
                      isImage: true
                    };
                    text = ''; // Clear text khi là ảnh
                  } else if (text.startsWith('[FILE] ')) {
                    const parts = text.replace('[FILE] ', '').split(' - ');
                    const fileUrl = parts[0];
                    const fileName = parts[1] || 'File';
                    file = {
                      name: fileName,
                      url: fileUrl,
                      type: 'application/octet-stream',
                      size: 0,
                      isImage: false
                    };
                    text = ''; // Clear text khi là file
                  }
                  
                  return [...prev, {
                    id: msg.id,
                    text: text,
                    isBot: true,
                    timestamp: new Date(msg.timestamp),
                    file: file
                  }];
                });
              });
            }
          }
        } catch (error) {
          console.error('Polling error:', error);
        }
      }, 1500); // Poll mỗi 1.5 giây (nhanh hơn)
      
      return () => {
        if (pollingRef.current) {
          clearInterval(pollingRef.current);
        }
      };
    }
  }, [isAdminChatMode, sessionId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isVisible) {
      scrollToBottom();
    }
  }, [messages, isVisible]);

  // Xử lý tin nhắn tự động (từ nút "CHAT VỚI SHOP")
  const handleAutoSend = async (message: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      text: message,
      isBot: false,
      timestamp: new Date(),
      status: 'sending'
    };
    setMessages(prev => [...prev, userMessage]);
    
    // Kích hoạt Admin mode
    if (message.toLowerCase().includes('chat với admin') || message.toLowerCase().includes('chat voi admin')) {
      setIsAdminChatMode(true);
      setAdminMode(true);
      
      // Gửi notification đến Telegram
      const success = await sendToAdmin(sessionId, message);
      
      // Cập nhật status
      setMessages(prev => prev.map(msg => 
        msg.id === userMessage.id 
          ? { ...msg, status: success ? 'delivered' : 'sent' } 
          : msg
      ));
    }
  };

  // Gửi tin nhắn đến Admin
  const sendToAdmin = async (sid: string, text: string): Promise<boolean> => {
    try {
      const displayName = getDisplayName();
      const response = await fetch('/api/admin-chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: sid,
          message: text,
          customerInfo: {
            name: displayName,
            timestamp: new Date().toISOString()
          }
        })
      });
      const data = await response.json();
      return data.success;
    } catch (error) {
      console.error('Error sending to admin:', error);
      return false;
    }
  };

  const handleSend = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMessageText = inputText.trim();
    setIsLoading(true);
    
    // Thêm message của user với status 'sending'
    const userMessage: Message = {
      id: Date.now().toString(),
      text: userMessageText,
      isBot: false,
      timestamp: new Date(),
      status: 'sending'
    };
    setMessages(prev => [...prev, userMessage]);
    setInputText('');

    // Nếu đang ở Admin mode, gửi đến Admin
    if (isAdminChatMode) {
      // Cập nhật ngay thành 'sent'
      setMessages(prev => prev.map(msg => 
        msg.id === userMessage.id ? { ...msg, status: 'sent' as const } : msg
      ));
      
      const success = await sendToAdmin(sessionId, userMessageText);
      
      // Cập nhật thành 'delivered' sau khi gửi thành công
      setTimeout(() => {
        setMessages(prev => prev.map(msg => 
          msg.id === userMessage.id 
            ? { ...msg, status: success ? 'delivered' : 'sent' } 
            : msg
        ));
      }, 300); // Delay ngắn để có hiệu ứng chuyển trạng thái
      
      setIsLoading(false);
      return;
    }

    // Check nếu khách muốn chat với admin
    if (userMessageText.toLowerCase().includes('chat với admin') || 
        userMessageText.toLowerCase().includes('chat voi admin') ||
        userMessageText.toLowerCase().includes('gặp admin') ||
        userMessageText.toLowerCase().includes('liên hệ admin')) {
      setIsAdminChatMode(true);
      setAdminMode(true);
      
      const success = await sendToAdmin(sessionId, userMessageText);
      
      // Cập nhật status
      setMessages(prev => prev.map(msg => 
        msg.id === userMessage.id 
          ? { ...msg, status: success ? 'delivered' : 'sent' } 
          : msg
      ));
      
      setIsLoading(false);
      return;
    }

    // Cập nhật thành 'sent' ngay khi bắt đầu gọi API
    setMessages(prev => prev.map(msg => 
      msg.id === userMessage.id ? { ...msg, status: 'sent' } : msg
    ));

    // Thêm loading message (AI mode)
    const loadingMessage: Message = {
      id: (Date.now() + 1).toString(),
      text: 'Em đang suy nghĩ... 🤔💭',
      isBot: true,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, loadingMessage]);

    try {
      // Chuẩn bị lịch sử hội thoại (chỉ lấy 10 tin nhắn gần nhất để tránh quá dài)
      const recentMessages = messages.slice(-10);
      const conversationHistory = recentMessages.map(msg => ({
        text: msg.text,
        isBot: msg.isBot
      }));

      // Gọi API Gemini với sessionId
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessageText,
          conversationHistory: conversationHistory,
          sessionId: sessionId
        }),
      });

      const data = await response.json();

      // Xóa loading message
      setMessages(prev => prev.filter(msg => msg.id !== loadingMessage.id));

      // Đánh dấu tin nhắn user là 'seen' vì AI đã phản hồi
      setMessages(prev => prev.map(msg => 
        msg.id === userMessage.id ? { ...msg, status: 'seen' } : msg
      ));

      if (data.success) {
        // Cập nhật sessionId nếu server trả về
        if (data.sessionId && data.sessionId !== sessionId) {
          setSessionId(data.sessionId);
          localStorage.setItem('ai_chat_session_id', data.sessionId);
        }

        const botResponse: Message = {
          id: (Date.now() + 2).toString(),
          text: data.message,
          isBot: true,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, botResponse]);
      } else {
        const errorResponse: Message = {
          id: (Date.now() + 2).toString(),
          text: 'Ui xin lỗi anh/chị nha~ 🥺 Em đang bị lag một chút, anh/chị thử hỏi lại giúp em được không ạ? 💕',
          isBot: true,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, errorResponse]);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      // Xóa loading message
      setMessages(prev => prev.filter(msg => msg.id !== loadingMessage.id));
      
      const errorResponse: Message = {
        id: (Date.now() + 2).toString(),
        text: 'Hic em bị lỗi rồi anh/chị ơi 😢 Anh/chị liên hệ Zalo 0965.268.536 để được hỗ trợ nhanh hơn nha! 💖',
        isBot: true,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorResponse]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Xóa session và bắt đầu cuộc hội thoại mới
  const handleNewChat = () => {
    const newSessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('ai_chat_session_id', newSessionId);
    setSessionId(newSessionId);
    setIsAdminChatMode(false);
    setAdminMode(false);
    setMessages([
      {
        id: '1',
        text: 'Ui chào anh/chị yêu~ 💕\n\nEm là trợ lý dễ thương của Shop MMO Tiện Ích nè! 🌸\n\nEm có thể giúp anh/chị:\n• Tư vấn sản phẩm xịn xò ✨\n• Giải thích giá cả, so sánh gói\n• Hỗ trợ bảo hành fulltime\n• Tâm sự chuyện trời đất 🤭\n\nAnh/chị cần gì cứ nói em nha~ 🥰',
        isBot: true,
        timestamp: new Date()
      }
    ]);
  };

  // Render status indicator (giống Messenger)
  const renderStatusIndicator = (message: Message, isLastUserMessage: boolean) => {
    if (message.isBot || !isLastUserMessage) return null;
    
    switch (message.status) {
      case 'sending':
        return (
          <div className="flex items-center gap-1 text-[10px] text-gray-400 mt-1 justify-end">
            <div className="w-2 h-2 border border-gray-400 border-t-transparent rounded-full animate-spin"></div>
            <span>Đang gửi...</span>
          </div>
        );
      case 'sent':
        return (
          <div className="flex items-center gap-1 text-[10px] text-gray-400 mt-1 justify-end">
            <Check size={12} />
            <span>Đã gửi</span>
          </div>
        );
      case 'delivered':
        return (
          <div className="flex items-center gap-1 text-[10px] text-gray-400 mt-1 justify-end">
            <CheckCheck size={12} />
            <span>Đã nhận</span>
          </div>
        );
      case 'seen':
        return (
          <div className="flex items-center gap-1 text-[10px] text-blue-500 mt-1 justify-end">
            <CheckCheck size={12} />
            <span>Đã xem</span>
          </div>
        );
      default:
        return null;
    }
  };

  // Tìm index của tin nhắn user cuối cùng
  const lastUserMessageIndex = messages.map((m, i) => (!m.isBot ? i : -1)).filter(i => i !== -1).pop();

  // Nếu chưa đăng nhập, hiện thông báo yêu cầu đăng nhập
  if (!isLoggedIn) {
    return (
      <div 
        className={`fixed bottom-24 right-9 z-[9999] w-[380px] h-[400px] bg-white dark:bg-[#1e293b] rounded-2xl shadow-2xl flex flex-col border border-gray-200 dark:border-gray-700 transition-all duration-300 ${
          isVisible 
            ? 'opacity-100 translate-y-0 pointer-events-auto' 
            : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white p-4 rounded-t-2xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bot size={24} />
            <div>
              <h3 className="font-bold text-lg">Trợ lý AI 🌸</h3>
              <p className="text-xs text-orange-100">Yêu cầu đăng nhập</p>
            </div>
          </div>
          <button
            onClick={() => onClose?.()}
            className="p-1 hover:bg-orange-700/50 rounded-full transition"
          >
            <X size={18} className="text-white" />
          </button>
        </div>

        {/* Login Required Content */}
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <div className="w-20 h-20 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mb-4">
            <LogIn size={40} className="text-orange-500" />
          </div>
          <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-2">
            Yêu cầu đăng nhập
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            Vui lòng đăng nhập hoặc đăng ký để sử dụng tính năng chat với Shop.
          </p>
          <div className="space-y-3 w-full">
            <button
              onClick={() => {
                onClose?.();
                router.push('/login');
              }}
              className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl transition"
            >
              Đăng nhập
            </button>
            <button
              onClick={() => {
                onClose?.();
                router.push('/register');
              }}
              className="w-full py-3 border-2 border-orange-500 text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/20 font-bold rounded-xl transition"
            >
              Đăng ký tài khoản
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`fixed bottom-24 right-9 z-[9999] w-[380px] h-[550px] bg-white dark:bg-[#1e293b] rounded-2xl shadow-2xl flex flex-col border border-gray-200 dark:border-gray-700 transition-all duration-300 ${
        isVisible 
          ? 'opacity-100 translate-y-0 pointer-events-auto' 
          : 'opacity-0 translate-y-4 pointer-events-none'
      }`}
    >
          {/* Header */}
          <div className={`${isAdminChatMode ? 'bg-gradient-to-r from-orange-500 to-red-500' : 'bg-gradient-to-r from-green-600 to-emerald-500'} text-white p-4 rounded-t-2xl flex items-center justify-between transition-colors duration-300`}>
            <div className="flex items-center gap-2">
              <div className="relative">
                {isAdminChatMode ? <User size={24} /> : <Bot size={24} />}
                <span className={`absolute -bottom-1 -right-1 w-3 h-3 ${isAdminChatMode ? 'bg-orange-300' : 'bg-green-300'} rounded-full border-2 ${isAdminChatMode ? 'border-orange-500' : 'border-green-600'}`}></span>
              </div>
              <div>
                <h3 className="font-bold text-lg">
                  {isAdminChatMode ? '👨‍💼 Chat với Admin' : 'Trợ lý AI 🌸'}
                </h3>
                <p className={`text-xs ${isAdminChatMode ? 'text-orange-100' : 'text-green-100'}`}>
                  {isAdminChatMode ? 'Admin sẽ phản hồi sớm nhất' : 'Online - Sẵn sàng hỗ trợ'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {/* Toggle Switch in Header */}
              <button
                onClick={() => {
                  setIsAdminChatMode(!isAdminChatMode);
                  setAdminMode(!isAdminChatMode);
                }}
                className={`relative w-14 h-7 rounded-full transition-colors duration-300 ${
                  isAdminChatMode 
                    ? 'bg-white/30' 
                    : 'bg-white/30'
                }`}
                title={isAdminChatMode ? 'Chuyển sang AI' : 'Chuyển sang Admin'}
              >
                <div 
                  className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-300 flex items-center justify-center ${
                    isAdminChatMode ? 'translate-x-8' : 'translate-x-1'
                  }`}
                >
                  {isAdminChatMode ? (
                    <User size={12} className="text-orange-500" />
                  ) : (
                    <Bot size={12} className="text-green-500" />
                  )}
                </div>
              </button>
              <button
                onClick={() => onClose?.()}
                className={`p-1 ${isAdminChatMode ? 'hover:bg-orange-700/50' : 'hover:bg-green-700/50'} rounded-full transition`}
              >
                <X size={18} className="text-white" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-900">
            {messages.map((message, index) => (
              <div key={message.id}>
                <div className={`flex ${message.isBot ? 'justify-start' : 'justify-end'}`}>
                  <div
                    className={`max-w-[80%] rounded-2xl p-3 shadow-sm ${
                      message.isBot
                        ? 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-tl-none'
                        : isAdminChatMode 
                          ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-tr-none'
                          : 'bg-gradient-to-r from-green-600 to-emerald-500 text-white rounded-tr-none'
                    }`}
                  >
                    {/* Hiển thị file/ảnh nếu có */}
                    {message.file && (
                      <div className="mb-2">
                        {message.file.isImage ? (
                          <img 
                            src={message.file.url} 
                            alt={message.file.name}
                            className="max-w-full rounded-lg cursor-pointer hover:opacity-90 transition"
                            onClick={() => window.open(message.file!.url, '_blank')}
                          />
                        ) : (
                          <a 
                            href={message.file.url}
                            download={message.file.name}
                            className={`flex items-center gap-2 p-2 rounded-lg ${
                              message.isBot 
                                ? 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600' 
                                : 'bg-white/20 hover:bg-white/30'
                            } transition`}
                          >
                            <FileText size={20} />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-medium truncate">{message.file.name}</p>
                              <p className="text-[10px] opacity-70">{(message.file.size / 1024).toFixed(1)} KB</p>
                            </div>
                            <Download size={16} />
                          </a>
                        )}
                      </div>
                    )}
                    {/* Hiển thị ảnh từ text [IMAGE] */}
                    {!message.file && message.text && message.text.startsWith('[IMAGE] ') && (
                      <img 
                        src={message.text.replace('[IMAGE] ', '')}
                        alt="Hình ảnh"
                        className="max-w-full rounded-lg cursor-pointer hover:opacity-90 transition"
                        onClick={() => window.open(message.text.replace('[IMAGE] ', ''), '_blank')}
                      />
                    )}
                    {/* Hiển thị file từ text [FILE] */}
                    {!message.file && message.text && message.text.startsWith('[FILE] ') && (
                      <a 
                        href={message.text.split(' - ')[0].replace('[FILE] ', '')}
                        download
                        className={`flex items-center gap-2 p-2 rounded-lg ${
                          message.isBot 
                            ? 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600' 
                            : 'bg-white/20 hover:bg-white/30'
                        } transition`}
                      >
                        <FileText size={20} />
                        <span className="text-xs">{message.text.split(' - ')[1] || 'File'}</span>
                        <Download size={16} />
                      </a>
                    )}
                    {/* Text message - không hiển thị nếu là [IMAGE] hoặc [FILE] */}
                    {message.text && !message.text.startsWith('[IMAGE]') && !message.text.startsWith('[FILE]') && (
                      <p className="text-sm whitespace-pre-line">{message.text}</p>
                    )}
                    <p className={`text-[10px] mt-1 ${message.isBot ? 'text-gray-400' : isAdminChatMode ? 'text-orange-100' : 'text-green-100'}`}>
                      {message.timestamp.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
                {/* Status indicator - chỉ hiển thị cho tin nhắn user cuối cùng */}
                {renderStatusIndicator(message, index === lastUserMessageIndex)}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1e293b] rounded-b-2xl">
            {/* Hidden file inputs */}
            <input
              type="file"
              ref={imageInputRef}
              onChange={(e) => handleFileUpload(e, true)}
              accept="image/*"
              className="hidden"
            />
            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => handleFileUpload(e, false)}
              className="hidden"
            />
            
            <div className="flex items-center gap-2">
              {/* Image button */}
              <button
                onClick={() => imageInputRef.current?.click()}
                disabled={isUploading}
                className={`p-2 rounded-full transition ${isAdminChatMode ? 'text-orange-500 hover:bg-orange-50' : 'text-green-500 hover:bg-green-50'} dark:hover:bg-gray-700 disabled:opacity-50`}
                title="Gửi ảnh"
              >
                <Image size={20} />
              </button>
              
              {/* File button */}
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className={`p-2 rounded-full transition ${isAdminChatMode ? 'text-orange-500 hover:bg-orange-50' : 'text-green-500 hover:bg-green-50'} dark:hover:bg-gray-700 disabled:opacity-50`}
                title="Đính kèm file"
              >
                <Paperclip size={20} />
              </button>
              
              {/* Text input */}
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={isAdminChatMode ? "Nhắn tin cho Admin..." : "Nhập câu hỏi..."}
                  disabled={isLoading || isUploading}
                  className={`w-full px-4 py-2 pr-10 border border-gray-300 dark:border-gray-600 rounded-full focus:outline-none focus:ring-2 ${isAdminChatMode ? 'focus:ring-orange-500' : 'focus:ring-green-500'} dark:bg-gray-800 dark:text-white disabled:opacity-50`}
                />
                
                {/* Emoji button */}
                <button
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className={`absolute right-3 top-1/2 -translate-y-1/2 ${isAdminChatMode ? 'text-orange-500 hover:text-orange-600' : 'text-green-500 hover:text-green-600'} transition`}
                  title="Emoji"
                >
                  <Smile size={20} />
                </button>
                
                {/* Emoji Picker */}
                {showEmojiPicker && (
                  <EmojiPicker 
                    onSelect={handleEmojiSelect} 
                    onClose={() => setShowEmojiPicker(false)} 
                  />
                )}
              </div>
              
              {/* Send button */}
              <button
                onClick={handleSend}
                disabled={isLoading || isUploading || !inputText.trim()}
                className={`${isAdminChatMode ? 'bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600' : 'bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600'} text-white p-2 rounded-full transition disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                <Send size={20} />
              </button>
            </div>
            
            {/* Upload indicator */}
            {isUploading && (
              <div className="flex items-center justify-center gap-2 mt-2 text-xs text-gray-500">
                <div className="w-3 h-3 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                Đang tải lên...
              </div>
            )}
          </div>
        </div>
  );
}
