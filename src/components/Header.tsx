// src/components/Header.tsx
"use client";
import { 
  Bell, 
  Moon, 
  Sun,
  User, 
  LogOut, 
  Settings, 
  History, 
  Wallet, 
  Shield,
  X
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import FloatingIcons from './FloatingIcons';

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [balance, setBalance] = useState(0);
  const [username, setUsername] = useState('');
  const [avatar, setAvatar] = useState<string | null>(null);
  const isHomePage = pathname === '/';

  // Lấy thông tin user và balance
  const fetchUserInfo = async () => {
    try {
      const savedUsername = localStorage.getItem('user');
      console.log('Header - Fetching user info for:', savedUsername);
      
      if (savedUsername) {
        setUsername(savedUsername);
        const response = await fetch(`/api/user/info?username=${encodeURIComponent(savedUsername)}`);
        const data = await response.json();
        console.log('Header - API response:', data);
        
        if (data.success && data.user) {
          const balanceValue = Number(data.user.balance) || 0;
          setBalance(balanceValue);
          setAvatar(data.user.avatar || null);
          console.log('Header - Balance updated to:', balanceValue);
          console.log('Header - Avatar:', data.user.avatar);
        } else {
          console.error('Header - Failed to fetch user info:', data.message);
          setBalance(0);
          setAvatar(null);
        }
      } else {
        console.log('Header - No username in localStorage');
        setBalance(0);
        setUsername('');
        setAvatar(null);
      }
    } catch (error) {
      console.error('Header - Error fetching user info:', error);
      setBalance(0);
    }
  };

  // Khởi tạo dark mode và user info từ localStorage khi component mount
  useEffect(() => {
    setMounted(true);
    const savedDarkMode = localStorage.getItem('darkMode') === 'true';
    setIsDarkMode(savedDarkMode);
    
    // Áp dụng class ngay lập tức
    if (savedDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    // Đợi một chút để đảm bảo localStorage đã sẵn sàng (đặc biệt sau khi login)
    const timeout = setTimeout(() => {
      fetchUserInfo();
    }, 100);

    // Refresh balance mỗi 3 giây
    const interval = setInterval(fetchUserInfo, 3000);
    
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, []);

  // Hàm xử lý khi bấm nút chuyển chế độ
  const toggleDarkMode = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    localStorage.setItem('darkMode', newMode.toString());
    
    // Thêm/Xóa class 'dark' vào thẻ HTML
    const html = document.documentElement;
    
    if (newMode) {
      html.classList.add('dark');
      html.setAttribute('data-theme', 'dark');
    } else {
      html.classList.remove('dark');
      html.removeAttribute('data-theme');
    }
    
    // Force reflow để đảm bảo styles được áp dụng
    void html.offsetHeight;
    
    // Trigger custom event để DarkModeProvider có thể listen
    window.dispatchEvent(new CustomEvent('themechange', { detail: { darkMode: newMode } }));
  };

  // Hàm xử lý đăng xuất
  const handleLogout = () => {
    localStorage.removeItem('user');
    sessionStorage.removeItem('user');
    router.push('/login');
  };

  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch thông báo
  const fetchNotifications = async () => {
    try {
      const savedUsername = localStorage.getItem('user');
      if (!savedUsername) return;
      
      const response = await fetch(`/api/notifications?username=${encodeURIComponent(savedUsername)}`);
      const data = await response.json();
      
      if (data.success && data.notifications) {
        setNotifications(data.notifications);
        setUnreadCount(data.notifications.filter((n: any) => !n.read).length);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  // Fetch notifications khi mount
  useEffect(() => {
    if (mounted) {
      fetchNotifications();
      // Refresh notifications mỗi 10 giây
      const interval = setInterval(fetchNotifications, 10000);
      return () => clearInterval(interval);
    }
  }, [mounted]);

  // Format thời gian
  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Vừa xong';
    if (diffMins < 60) return `${diffMins} phút trước`;
    if (diffHours < 24) return `${diffHours} giờ trước`;
    return `${diffDays} ngày trước`;
  };

  // Đánh dấu đã đọc tất cả
  const markAllAsRead = async () => {
    try {
      const savedUsername = localStorage.getItem('user');
      if (!savedUsername) return;
      
      await fetch('/api/notifications', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: savedUsername })
      });
      
      setNotifications(notifications.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking notifications as read:', error);
    }
  };

  // Tránh hydration mismatch
  if (!mounted) {
    return (
      <header className="h-16 bg-white shadow-sm flex items-center justify-between px-6 sticky top-0 z-40 border-b border-gray-100">
        <div className="flex items-center gap-4">
          <button className="flex items-center gap-2 px-3 py-1.5 border border-blue-200 bg-blue-50 text-blue-700 rounded-md font-bold text-sm">
            <Wallet size={16} />
            <span>Ví: 0đ</span>
          </button>
        </div>
        <div className="flex items-center gap-2">
          {/* Placeholder cho FloatingIcons khi chưa mount */}
          <div className="w-0"></div>
        </div>
      </header>
    );
  }

  return (
    <header className="h-16 bg-white dark:bg-[#1e293b] shadow-sm dark:shadow-gray-900/50 flex items-center justify-between px-6 sticky top-0 z-40 border-b border-gray-100 dark:border-gray-700 transition-colors duration-300">
      
      <div className="flex items-center gap-4">
        <button className="flex items-center gap-2 px-3 py-1.5 border border-blue-200 bg-blue-50 text-blue-700 rounded-md font-bold text-sm hover:bg-blue-100 transition shadow-sm dark:bg-blue-900/50 dark:text-blue-200 dark:border-blue-800">
          <Wallet size={16} />
          <span>Ví: {balance.toLocaleString('vi-VN')}đ</span>
        </button>
      </div>

      <div className="flex items-center gap-3">
        {/* Floating Icons - Chỉ hiển thị ở trang chủ và khi đã mount */}
        {mounted && isHomePage && <FloatingIcons />}
        
        {/* Toggle Switch cho Light/Dark Mode */}
        <button
          onClick={toggleDarkMode}
          className="relative w-20 h-9 rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          title="Chế độ Sáng/Tối"
          aria-label="Toggle dark mode"
        >
          {/* Background của toggle */}
          <div className={`absolute inset-0 rounded-full transition-colors duration-300 ${
            isDarkMode 
              ? 'bg-gray-700' 
              : 'bg-blue-500'
          }`}>
            {/* Sun icon (Light mode) */}
            <div className={`absolute left-1 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center transition-all duration-300 ${
              isDarkMode 
                ? 'opacity-0 scale-0' 
                : 'opacity-100 scale-100 bg-white'
            }`}>
              <Sun size={16} className="text-blue-500" />
            </div>
            
            {/* Moon icon (Dark mode) */}
            <div className={`absolute right-1 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center transition-all duration-300 ${
              isDarkMode 
                ? 'opacity-100 scale-100 bg-gray-800' 
                : 'opacity-0 scale-0'
            }`}>
              <Moon size={16} className="text-white" />
            </div>
          </div>
        </button>
        
        <div className="relative">
          <button 
            onClick={() => {
              setIsNotifOpen(!isNotifOpen);
              setIsUserMenuOpen(false);
            }}
            className={`p-2 rounded-full relative transition duration-200 dark:text-gray-300 dark:hover:bg-gray-800 ${isNotifOpen ? 'bg-blue-50 text-blue-600 dark:bg-gray-800' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] font-bold h-4 w-4 flex items-center justify-center rounded-full border-2 border-white dark:border-gray-900">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {isNotifOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setIsNotifOpen(false)}></div>
              <div className="absolute right-0 top-full mt-3 w-80 bg-white dark:bg-[#1e293b] rounded-xl shadow-2xl border border-gray-100 dark:border-gray-700 z-40 overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-800">
                  <h3 className="font-bold text-gray-700 dark:text-gray-200">Thông báo</h3>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <button 
                        onClick={markAllAsRead}
                        className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                      >
                        Đánh dấu đã đọc
                      </button>
                    )}
                    <button onClick={() => setIsNotifOpen(false)}><X size={16} className="text-gray-400 hover:text-red-500"/></button>
                  </div>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                      <Bell size={32} className="mx-auto mb-2 opacity-50" />
                      <p className="text-sm">Chưa có thông báo nào</p>
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div 
                        key={notif.id} 
                        className={`px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer border-b border-gray-50 dark:border-gray-800 last:border-0 transition flex gap-3 ${!notif.read ? 'bg-blue-50/50 dark:bg-blue-900/20' : ''}`}
                      >
                        <div className={`mt-1 min-w-[8px] h-2 w-2 rounded-full ${
                          notif.type === 'success' ? 'bg-green-500' : 
                          notif.type === 'warning' ? 'bg-orange-500' : 
                          notif.type === 'error' ? 'bg-red-500' : 
                          'bg-blue-500'
                        }`}></div>
                        <div className="flex-1">
                          <p className="text-sm text-gray-800 dark:text-gray-200 font-semibold leading-snug">{notif.title}</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400 leading-snug">{notif.message}</p>
                          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{formatTime(notif.createdAt)}</p>
                        </div>
                        {!notif.read && (
                          <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="relative ml-1">
          <button 
            onClick={() => {
              setIsUserMenuOpen(!isUserMenuOpen);
              setIsNotifOpen(false);
            }}
            className="flex items-center gap-2 p-1.5 pr-3 rounded-full transition border border-transparent hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-gray-200 dark:hover:border-gray-700"
          >
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-full flex items-center justify-center text-white shadow-sm ring-2 ring-white dark:ring-gray-700 overflow-hidden">
               {avatar ? (
                 <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
               ) : (
                 <User size={16} />
               )}
            </div>
            <div className="text-left hidden md:block">
              <span className="font-bold text-sm text-gray-700 dark:text-gray-200 block leading-none mb-0.5">{username || 'Chưa đăng nhập'}</span>
              <span className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">Thành viên</span>
            </div>
          </button>

           {isUserMenuOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setIsUserMenuOpen(false)}></div>
              <div className="absolute right-0 top-full mt-3 w-64 bg-white dark:bg-[#1e293b] rounded-xl shadow-2xl border border-gray-100 dark:border-gray-700 z-40 overflow-hidden">
                <div className="px-5 py-4 bg-gradient-to-r from-blue-600 to-blue-500 text-white">
                  <p className="text-base font-bold">{username || 'Chưa đăng nhập'}</p>
                  <p className="text-xs opacity-80 mt-1">Số dư: {balance.toLocaleString('vi-VN')}đ</p>
                </div>
                <div className="py-2">
                  <MenuItem icon={User} label="Trang cá nhân" href="/profile" onClose={() => setIsUserMenuOpen(false)} />
                  <MenuItem icon={Settings} label="Thay đổi mật khẩu" href="/change-password" onClose={() => setIsUserMenuOpen(false)} />
                  <MenuItem icon={History} label="Nhật ký hoạt động" href="/activity-log" onClose={() => setIsUserMenuOpen(false)} />
                  <MenuItem icon={Wallet} label="Biến động số dư" href="/balance-history" onClose={() => setIsUserMenuOpen(false)} />
                  <MenuItem icon={Shield} label="Bảo mật" href="/security" onClose={() => setIsUserMenuOpen(false)} />
                </div>
                <div className="border-t border-gray-100 dark:border-gray-700 py-2 bg-gray-50 dark:bg-gray-800">
                   <button 
                     onClick={handleLogout}
                     className="w-full px-4 py-2 text-left text-sm font-bold text-red-600 hover:bg-red-50 dark:hover:bg-gray-700 flex items-center gap-3 transition"
                   >
                      <LogOut size={16} />
                      Đăng xuất
                   </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function MenuItem({ icon: Icon, label, href, onClose }: { icon: any, label: string, href?: string, onClose?: () => void }) {
  const router = useRouter();
  
  const handleClick = () => {
    if (href) {
      router.push(href);
      onClose?.();
    }
  };

  if (href) {
    return (
      <button 
        onClick={handleClick}
        className="w-full px-4 py-2.5 text-left text-sm text-gray-600 dark:text-gray-300 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-gray-800 flex items-center gap-3 transition group font-medium"
      >
        <Icon size={16} className="text-gray-400 dark:text-gray-500 group-hover:text-blue-500 transition" />
        {label}
      </button>
    );
  }

  return (
    <button className="w-full px-4 py-2.5 text-left text-sm text-gray-600 dark:text-gray-300 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-gray-800 flex items-center gap-3 transition group font-medium">
      <Icon size={16} className="text-gray-400 dark:text-gray-500 group-hover:text-blue-500 transition" />
      {label}
    </button>
  );
}
