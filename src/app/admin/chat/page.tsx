"use client";
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Send, Search, Phone, Video, Info, Image, Smile, ThumbsUp, LogOut, MessageCircle, Paperclip, Download, FileText, Trash2, X, User, Wallet, ShoppingBag, Calendar, CreditCard } from 'lucide-react';
import EmojiPicker from '../../../components/EmojiPicker';

interface FileAttachment {
  name: string;
  url: string;
  type: string;
  size: number;
  isImage: boolean;
}

interface ChatMessage {
  id: string;
  text: string;
  isAdmin: boolean;
  timestamp: string;
  read: boolean;
  file?: FileAttachment;
}

interface ChatSession {
  sessionId: string;
  customerName: string;
  messages: ChatMessage[];
  updatedAt: string;
  createdAt: string;
  isActive: boolean;
}

interface CustomerInfo {
  username: string;
  email?: string;
  balance: number;
  totalDeposit: number;
  totalSpent: number;
  totalOrders: number;
  createdAt: string;
  avatar?: string;
}

export default function AdminChatPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [selectedSession, setSelectedSession] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showCustomerInfo, setShowCustomerInfo] = useState(false);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo | null>(null);
  const [loadingCustomerInfo, setLoadingCustomerInfo] = useState(false);
  const [customerAvatars, setCustomerAvatars] = useState<Record<string, string>>({});
  const [currentDateTime, setCurrentDateTime] = useState(new Date());
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  // Cập nhật thời gian hiện tại mỗi giây
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Format date time
  const formatDateTime = (date: Date) => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
  };

  // Kiểm tra trạng thái hoạt động của user
  const getUserActivityStatus = (session: ChatSession) => {
    // Tìm tin nhắn cuối cùng của khách (không phải admin)
    const lastCustomerMessage = [...session.messages].reverse().find(m => !m.isAdmin);
    
    if (!lastCustomerMessage) {
      return { isOnline: false, statusText: 'Chưa có tin nhắn' };
    }

    const lastActiveTime = new Date(lastCustomerMessage.timestamp);
    const now = new Date();
    const diffMs = now.getTime() - lastActiveTime.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    // Online nếu hoạt động trong 3 phút gần đây
    if (diffMinutes < 3) {
      return { isOnline: true, statusText: 'Đang hoạt động' };
    } else if (diffMinutes < 60) {
      return { isOnline: false, statusText: `Hoạt động ${diffMinutes} phút trước` };
    } else if (diffHours < 24) {
      return { isOnline: false, statusText: `Hoạt động ${diffHours} giờ trước` };
    } else {
      return { isOnline: false, statusText: `Hoạt động ${diffDays} ngày trước` };
    }
  };

  // Đánh dấu tin nhắn đã xem khi chọn session
  const markMessagesSeen = async (sessionId: string) => {
    try {
      await fetch('/api/admin-chat/mark-seen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId })
      });
    } catch (error) {
      console.error('Error marking seen:', error);
    }
  };

  // Xử lý khi chọn session
  const handleSelectSession = (sessionId: string) => {
    setSelectedSession(sessionId);
    markMessagesSeen(sessionId);
  };

  // Xử lý upload file (admin)
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, isImage: boolean = false) => {
    const file = e.target.files?.[0];
    if (!file || !selectedSession) return;

    e.target.value = '';
    setIsUploading(true);
    
    try {
      const formData = new FormData();
      formData.append('file', file);

      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });

      const uploadData = await uploadResponse.json();

      if (uploadData.success) {
        // Gửi tin nhắn với file đính kèm
        const messageText = isImage ? `[IMAGE] ${uploadData.file.url}` : `[FILE] ${uploadData.file.url} - ${file.name}`;
        await fetch('/api/admin-chat/reply', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId: selectedSession,
            message: messageText,
            file: uploadData.file
          })
        });
        fetchSessions();
      } else {
        alert('Lỗi upload: ' + uploadData.error);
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
    setReplyText(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  // Xóa cuộc hội thoại
  const handleDeleteChat = async (sessionId: string) => {
    if (!confirm('Bạn có chắc muốn xóa cuộc hội thoại này?')) return;
    
    try {
      await fetch('/api/admin-chat/sessions', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId })
      });
      
      if (selectedSession === sessionId) {
        setSelectedSession(null);
      }
      fetchSessions();
    } catch (error) {
      console.error('Delete chat error:', error);
      alert('Lỗi khi xóa cuộc hội thoại');
    }
  };

  // Lấy thông tin khách hàng
  const fetchCustomerInfo = async (session: ChatSession) => {
    setLoadingCustomerInfo(true);
    setShowCustomerInfo(true);
    
    // Lấy username từ sessionId
    let username = session.customerName;
    if (session.sessionId.startsWith('user_')) {
      username = session.sessionId.replace('user_', '');
    }
    
    try {
      const response = await fetch(`/api/user/info?username=${encodeURIComponent(username)}`);
      const data = await response.json();
      
      if (data.success) {
        setCustomerInfo(data.user);
      } else {
        // Nếu không tìm thấy user, tạo info mặc định
        setCustomerInfo({
          username: username,
          balance: 0,
          totalDeposit: 0,
          totalSpent: 0,
          totalOrders: 0,
          createdAt: session.createdAt
        });
      }
    } catch (error) {
      console.error('Fetch customer info error:', error);
      setCustomerInfo({
        username: username,
        balance: 0,
        totalDeposit: 0,
        totalSpent: 0,
        totalOrders: 0,
        createdAt: session.createdAt
      });
    } finally {
      setLoadingCustomerInfo(false);
    }
  };

  // Check if admin is logged in
  useEffect(() => {
    const user = localStorage.getItem('user');
    if (user !== 'admin') {
      router.push('/login?redirect=/admin/chat');
      return;
    }
    setIsAuthenticated(true);
  }, [router]);

  // Ref để track usernames đã fetch avatar
  const fetchedAvatarUsersRef = useRef<Set<string>>(new Set());

  // Fetch all chat sessions và avatars
  const fetchSessions = async () => {
    try {
      const response = await fetch('/api/admin-chat/sessions');
      const data = await response.json();
      if (data.success) {
        setSessions(data.sessions);
        
        // Collect usernames CHƯA fetch avatar
        const newUsernames: string[] = [];
        data.sessions.forEach((session: ChatSession) => {
          if (session.sessionId.startsWith('user_')) {
            const username = session.sessionId.replace('user_', '');
            if (!fetchedAvatarUsersRef.current.has(username)) {
              newUsernames.push(username);
              fetchedAvatarUsersRef.current.add(username);
            }
          }
        });
        
        // Fetch avatars cho users mới
        if (newUsernames.length > 0) {
          const avatarPromises = newUsernames.map(async (username) => {
            try {
              const res = await fetch(`/api/user/info?username=${encodeURIComponent(username)}`);
              const userData = await res.json();
              if (userData.success && userData.user?.avatar) {
                return { username, avatar: userData.user.avatar };
              }
            } catch (e) {
              // Nếu lỗi, xóa khỏi ref để retry lần sau
              fetchedAvatarUsersRef.current.delete(username);
            }
            return null;
          });
          
          const results = await Promise.all(avatarPromises);
          const newAvatars: Record<string, string> = {};
          results.forEach((result) => {
            if (result) {
              newAvatars[result.username] = result.avatar;
            }
          });
          
          if (Object.keys(newAvatars).length > 0) {
            setCustomerAvatars(prev => ({ ...prev, ...newAvatars }));
          }
        }
      }
    } catch (error) {
      console.error('Error fetching sessions:', error);
    }
  };

  // Auto refresh sessions
  useEffect(() => {
    if (!isAuthenticated) return;
    
    fetchSessions();
    const interval = setInterval(fetchSessions, 2000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedSession, sessions]);

  // Get selected session data
  const currentSession = sessions.find(s => s.sessionId === selectedSession);

  // Filter sessions by search
  const filteredSessions = sessions.filter(s => 
    s.sessionId.toLowerCase().includes(searchText.toLowerCase()) ||
    s.customerName?.toLowerCase().includes(searchText.toLowerCase()) ||
    s.messages.some(m => m.text.toLowerCase().includes(searchText.toLowerCase()))
  );
  
  // Lấy tên hiển thị của khách
  const getCustomerDisplayName = (session: ChatSession) => {
    if (session.customerName && session.customerName !== 'Khách') {
      return session.customerName;
    }
    if (session.sessionId.startsWith('user_')) {
      return session.sessionId.replace('user_', '');
    }
    return 'Khách vãng lai';
  };
  
  // Lấy chữ cái đầu cho avatar
  const getAvatarLetter = (session: ChatSession) => {
    const name = getCustomerDisplayName(session);
    return name.charAt(0).toUpperCase();
  };

  // Lấy avatar của khách (nếu có)
  const getCustomerAvatar = (session: ChatSession): string | null => {
    if (session.sessionId.startsWith('user_')) {
      const username = session.sessionId.replace('user_', '');
      return customerAvatars[username] || null;
    }
    return null;
  };

  // Send reply
  const handleSendReply = async () => {
    if (!replyText.trim() || !selectedSession) return;
    
    setIsLoading(true);
    try {
      const response = await fetch('/api/admin-chat/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: selectedSession,
          message: replyText.trim()
        })
      });
      
      const data = await response.json();
      if (data.success) {
        setReplyText('');
        fetchSessions();
      }
    } catch (error) {
      console.error('Error sending reply:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Count unread messages
  const getUnreadCount = (session: ChatSession) => {
    return session.messages.filter(m => !m.isAdmin && !m.read).length;
  };

  // Get last message
  const getLastMessage = (session: ChatSession) => {
    if (session.messages.length === 0) return '';
    const last = session.messages[session.messages.length - 1];
    const prefix = last.isAdmin ? 'Bạn: ' : '';
    return prefix + (last.text.length > 30 ? last.text.substring(0, 30) + '...' : last.text);
  };

  // Format time
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60000) return 'Vừa xong';
    if (diff < 3600000) return `${Math.floor(diff / 60000)} phút`;
    if (diff < 86400000) return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('user');
    router.push('/login');
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Đang kiểm tra quyền truy cập...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex bg-white">
      {/* Left Sidebar - Conversations */}
      <div className="w-[360px] border-r border-gray-200 flex flex-col bg-white">
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Chat</h1>
              <p className="text-xs text-gray-500">{formatDateTime(currentDateTime)}</p>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={handleLogout}
                className="p-2 hover:bg-gray-100 rounded-full transition text-gray-600"
                title="Đăng xuất"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>
          
          {/* Search */}
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Tìm kiếm trên Messenger"
              className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="px-2 py-2 border-b border-gray-200">
          <button className="px-4 py-2 bg-blue-100 text-blue-600 rounded-full text-sm font-semibold">
            Tất cả tin nhắn
          </button>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto">
          {filteredSessions.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <MessageCircle size={48} className="mx-auto mb-4 opacity-30" />
              <p className="text-sm">Chưa có tin nhắn nào</p>
            </div>
          ) : (
            filteredSessions.map((session) => {
              const unread = getUnreadCount(session);
              const isSelected = selectedSession === session.sessionId;
              const displayName = getCustomerDisplayName(session);
              const avatarLetter = getAvatarLetter(session);
              const customerAvatar = getCustomerAvatar(session);
              const activityStatus = getUserActivityStatus(session);
              
              return (
                <div
                  key={session.sessionId}
                  className={`flex items-center gap-3 px-2 py-3 mx-2 rounded-lg cursor-pointer transition group ${
                    isSelected ? 'bg-blue-50' : 'hover:bg-gray-100'
                  }`}
                >
                  {/* Avatar - Click để xem thông tin khách */}
                  <div 
                    className="relative flex-shrink-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      fetchCustomerInfo(session);
                    }}
                    title="Xem thông tin khách hàng"
                  >
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg hover:ring-2 hover:ring-blue-300 transition overflow-hidden">
                      {customerAvatar ? (
                        <img src={customerAvatar} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        avatarLetter
                      )}
                    </div>
                    <div className={`absolute bottom-0 right-0 w-4 h-4 ${activityStatus.isOnline ? 'bg-green-500' : 'bg-gray-400'} rounded-full border-2 border-white`} title={activityStatus.statusText}></div>
                  </div>
                  
                  {/* Info - Click để mở chat */}
                  <div 
                    className="flex-1 min-w-0"
                    onClick={() => handleSelectSession(session.sessionId)}
                  >
                    <div className="flex items-center justify-between">
                      <p className={`font-semibold text-[15px] ${unread > 0 ? 'text-gray-900' : 'text-gray-700'}`}>
                        {displayName}
                      </p>
                      <span className="text-xs text-gray-500">
                        {formatTime(session.updatedAt)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-0.5">
                      <p className={`text-sm truncate ${unread > 0 ? 'text-gray-900 font-semibold' : 'text-gray-500'}`}>
                        {getLastMessage(session)}
                      </p>
                      {unread > 0 && (
                        <span className="w-5 h-5 bg-blue-500 text-white text-xs rounded-full flex items-center justify-center flex-shrink-0 ml-2">
                          {unread}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  {/* Delete button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteChat(session.sessionId);
                    }}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full opacity-0 group-hover:opacity-100 transition"
                    title="Xóa cuộc hội thoại"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right - Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedSession && currentSession ? (
          <>
{/* Chat Header */}
                <div className="h-16 px-4 border-b border-gray-200 flex items-center justify-between bg-white">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-bold cursor-pointer hover:ring-2 hover:ring-blue-300 transition overflow-hidden"
                      onClick={() => fetchCustomerInfo(currentSession)}
                      title="Xem thông tin khách hàng"
                    >
                      {getCustomerAvatar(currentSession) ? (
                        <img src={getCustomerAvatar(currentSession)!} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        getAvatarLetter(currentSession)
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{getCustomerDisplayName(currentSession)}</p>
                  {(() => {
                    const status = getUserActivityStatus(currentSession);
                    return (
                      <p className={`text-xs flex items-center gap-1 ${status.isOnline ? 'text-green-500' : 'text-gray-500'}`}>
                        <span className={`w-2 h-2 ${status.isOnline ? 'bg-green-500' : 'bg-gray-400'} rounded-full`}></span>
                        {status.statusText}
                      </p>
                    );
                  })()}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button className="p-2 hover:bg-gray-100 rounded-full transition text-blue-500">
                  <Phone size={20} />
                </button>
                <button className="p-2 hover:bg-gray-100 rounded-full transition text-blue-500">
                  <Video size={20} />
                </button>
                <button 
                  onClick={() => fetchCustomerInfo(currentSession)}
                  className="p-2 hover:bg-gray-100 rounded-full transition text-blue-500"
                  title="Xem thông tin khách hàng"
                >
                  <Info size={20} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 bg-white">
              <div className="max-w-3xl mx-auto space-y-2">
                {currentSession.messages.map((message, index) => {
                  const isLast = index === currentSession.messages.length - 1;
                  const showAvatar = !message.isAdmin && (isLast || currentSession.messages[index + 1]?.isAdmin);
                  
                  return (
                    <div
                      key={message.id}
                      className={`flex items-end gap-2 ${message.isAdmin ? 'justify-end' : 'justify-start'}`}
                    >
                      {/* Customer Avatar */}
                      {!message.isAdmin && (
                        <div className={`w-7 h-7 flex-shrink-0 ${showAvatar ? '' : 'invisible'}`}>
                          <div className="w-7 h-7 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold overflow-hidden">
                            {getCustomerAvatar(currentSession) ? (
                              <img src={getCustomerAvatar(currentSession)!} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                              getAvatarLetter(currentSession)
                            )}
                          </div>
                        </div>
                      )}
                      
                      {/* Message Bubble */}
                      <div
                        className={`max-w-[65%] px-4 py-2 ${
                          message.isAdmin
                            ? 'bg-blue-500 text-white rounded-[20px] rounded-br-md'
                            : 'bg-gray-100 text-gray-900 rounded-[20px] rounded-bl-md'
                        }`}
                      >
                        {/* Hiển thị hình ảnh nếu là tin nhắn ảnh */}
                        {message.text.startsWith('[IMAGE]') ? (
                          <img 
                            src={message.text.replace('[IMAGE] ', '')}
                            alt="Hình ảnh"
                            className="max-w-full rounded-lg cursor-pointer hover:opacity-90 transition"
                            onClick={() => window.open(message.text.replace('[IMAGE] ', ''), '_blank')}
                          />
                        ) : message.text.startsWith('[FILE]') ? (
                          <a 
                            href={message.text.split(' - ')[0].replace('[FILE] ', '')}
                            download
                            className={`flex items-center gap-2 p-2 rounded-lg ${
                              message.isAdmin 
                                ? 'bg-white/20 hover:bg-white/30' 
                                : 'bg-gray-200 hover:bg-gray-300'
                            } transition`}
                          >
                            <FileText size={20} />
                            <span className="text-sm">{message.text.split(' - ')[1] || 'File'}</span>
                            <Download size={16} />
                          </a>
                        ) : (
                          <p className="text-[15px] whitespace-pre-line">{message.text}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Input */}
            <div className="p-4 border-t border-gray-100 bg-white">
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
              
              <div className="max-w-3xl mx-auto flex items-center gap-2">
                {/* Image button */}
                <button 
                  onClick={() => imageInputRef.current?.click()}
                  disabled={isUploading}
                  className="p-2 hover:bg-gray-100 rounded-full transition text-blue-500 disabled:opacity-50"
                  title="Gửi ảnh"
                >
                  <Image size={20} />
                </button>
                
                {/* File button */}
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="p-2 hover:bg-gray-100 rounded-full transition text-blue-500 disabled:opacity-50"
                  title="Đính kèm file"
                >
                  <Paperclip size={20} />
                </button>
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSendReply()}
                    placeholder="Aa"
                    disabled={isLoading || isUploading}
                    className="w-full px-4 py-2 pr-10 bg-gray-100 rounded-full text-[15px] focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                  />
                  <button 
                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-500 hover:text-blue-600"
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
                
                {/* Upload indicator */}
                {isUploading && (
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <div className="w-3 h-3 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                )}
                {replyText.trim() ? (
                  <button
                    onClick={handleSendReply}
                    disabled={isLoading}
                    className="p-2 text-blue-500 hover:bg-gray-100 rounded-full transition disabled:opacity-50"
                  >
                    <Send size={20} />
                  </button>
                ) : (
                  <button className="p-2 text-blue-500 hover:bg-gray-100 rounded-full transition">
                    <ThumbsUp size={20} />
                  </button>
                )}
              </div>
            </div>
          </>
        ) : (
          /* No conversation selected */
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageCircle size={40} className="text-white" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800 mb-2">Tin nhắn của bạn</h2>
              <p className="text-gray-500 text-sm">Chọn một cuộc trò chuyện để bắt đầu</p>
            </div>
          </div>
        )}
      </div>

      {/* Customer Info Modal */}
      {showCustomerInfo && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setShowCustomerInfo(false)}
        >
          <div 
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white">
              <button 
                onClick={() => setShowCustomerInfo(false)}
                className="absolute top-4 right-4 p-1 hover:bg-white/20 rounded-full transition"
              >
                <X size={20} />
              </button>
              
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center text-3xl font-bold">
                  {customerInfo?.avatar ? (
                    <img 
                      src={customerInfo.avatar} 
                      alt="Avatar" 
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    customerInfo?.username?.charAt(0).toUpperCase() || 'K'
                  )}
                </div>
                <div>
                  <h3 className="text-xl font-bold">{customerInfo?.username || 'Khách hàng'}</h3>
                  {customerInfo?.email && (
                    <p className="text-blue-100 text-sm">{customerInfo.email}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6">
              {loadingCustomerInfo ? (
                <div className="flex items-center justify-center py-8">
                  <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Số dư */}
                  <div className="flex items-center gap-4 p-4 bg-green-50 rounded-xl">
                    <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white">
                      <Wallet size={24} />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Số dư hiện tại</p>
                      <p className="text-xl font-bold text-green-600">
                        {(customerInfo?.balance || 0).toLocaleString()}đ
                      </p>
                    </div>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 gap-4">
                    {/* Tổng nạp */}
                    <div className="p-4 bg-blue-50 rounded-xl">
                      <div className="flex items-center gap-2 text-blue-600 mb-1">
                        <CreditCard size={18} />
                        <span className="text-sm">Tổng nạp</span>
                      </div>
                      <p className="text-lg font-bold text-gray-800">
                        {(customerInfo?.totalDeposit || 0).toLocaleString()}đ
                      </p>
                    </div>

                    {/* Tổng chi */}
                    <div className="p-4 bg-orange-50 rounded-xl">
                      <div className="flex items-center gap-2 text-orange-600 mb-1">
                        <ShoppingBag size={18} />
                        <span className="text-sm">Tổng chi</span>
                      </div>
                      <p className="text-lg font-bold text-gray-800">
                        {(customerInfo?.totalSpent || 0).toLocaleString()}đ
                      </p>
                    </div>

                    {/* Số đơn hàng */}
                    <div className="p-4 bg-purple-50 rounded-xl">
                      <div className="flex items-center gap-2 text-purple-600 mb-1">
                        <ShoppingBag size={18} />
                        <span className="text-sm">Đơn hàng</span>
                      </div>
                      <p className="text-lg font-bold text-gray-800">
                        {customerInfo?.totalOrders || 0} đơn
                      </p>
                    </div>

                    {/* Ngày đăng ký */}
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-2 text-gray-600 mb-1">
                        <Calendar size={18} />
                        <span className="text-sm">Ngày tham gia</span>
                      </div>
                      <p className="text-lg font-bold text-gray-800">
                        {customerInfo?.createdAt 
                          ? new Date(customerInfo.createdAt).toLocaleDateString('vi-VN')
                          : 'N/A'
                        }
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 pb-6">
              <button
                onClick={() => setShowCustomerInfo(false)}
                className="w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
