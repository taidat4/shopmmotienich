"use client";
import { Home, ShoppingCart, FileText, Newspaper, History, CreditCard, Phone, ChevronDown, Receipt, BookOpen, Briefcase, HelpCircle, Book, MessageCircle, Shield } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTranslation } from '@/hooks/useTranslation';

const menuItemsKeys = [
  { icon: Home, labelKey: 'sidebar.home', href: '/' },
  { icon: ShoppingCart, labelKey: 'sidebar.products', href: '/products', hasSub: true },
  { icon: Shield, labelKey: 'sidebar.warranty', href: '/warranty' },
  { icon: Newspaper, labelKey: 'sidebar.news', href: '/news' },
  { icon: MessageCircle, labelKey: 'sidebar.zaloGroup', href: 'https://zalo.me/g/fkwiwr006', isExternal: true },
  { icon: History, labelKey: 'sidebar.purchaseHistory', href: '/history' },
];

const otherMenuItemsKeys = [
  { icon: BookOpen, labelKey: 'sidebar.articles', href: '/articles' },
  { icon: Briefcase, labelKey: 'sidebar.tools', href: '/tools', hasSub: true },
  { icon: HelpCircle, labelKey: 'sidebar.faq', href: '/faq' },
  { icon: Book, labelKey: 'sidebar.apiDocs', href: '/api-docs' },
  { icon: MessageCircle, labelKey: 'sidebar.contact', href: '/contact' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isLanguageOpen, setIsLanguageOpen] = useState(false);
  const [balance, setBalance] = useState(0);
  const { language, setLanguage } = useLanguage();
  const { t } = useTranslation();

  // Lấy thông tin user và balance
  const fetchUserInfo = async () => {
    try {
      const savedUsername = localStorage.getItem('user');
      console.log('Sidebar - Fetching user info for:', savedUsername);
      
      if (savedUsername) {
        const response = await fetch(`/api/user/info?username=${encodeURIComponent(savedUsername)}`);
        const data = await response.json();
        console.log('Sidebar - API response:', data);
        
        if (data.success && data.user) {
          const balanceValue = Number(data.user.balance) || 0;
          setBalance(balanceValue);
          console.log('Sidebar - Balance updated to:', balanceValue);
        } else {
          console.error('Sidebar - Failed to fetch user info:', data.message);
          setBalance(0);
        }
      } else {
        console.log('Sidebar - No username in localStorage');
        setBalance(0);
      }
    } catch (error) {
      console.error('Sidebar - Error fetching user info:', error);
      setBalance(0);
    }
  };

  useEffect(() => {
    setMounted(true);
    const checkDarkMode = () => {
      setIsDarkMode(document.documentElement.classList.contains('dark'));
    };
    
    checkDarkMode();
    
    // Listen for theme changes
    window.addEventListener('themechange', checkDarkMode);
    window.addEventListener('darkmodechange', checkDarkMode);
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });
    
    // Đợi một chút để đảm bảo localStorage đã sẵn sàng (đặc biệt sau khi login)
    const timeout = setTimeout(() => {
      fetchUserInfo();
    }, 100);

    // Refresh balance mỗi 3 giây
    const interval = setInterval(fetchUserInfo, 3000);
    
    return () => {
      window.removeEventListener('themechange', checkDarkMode);
      window.removeEventListener('darkmodechange', checkDarkMode);
      observer.disconnect();
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, []);

  if (!mounted) {
    return (
      <div className="w-64 h-screen fixed left-0 top-0 text-white flex flex-col overflow-y-auto z-50 bg-[#0055FF]">
        <div className="p-5 border-b border-blue-500/30 bg-blue-800/20">
          <h1 className="flex flex-col">
            <span className="text-xl font-black uppercase tracking-wide leading-tight text-white">
              SHOP <span className="text-cyan-300">MMO Tiện Ích</span>
            </span>
            <span className="text-[10px] text-right font-bold uppercase tracking-[0.2em] opacity-70 mt-1">
              Hoàn toàn tự động
            </span>
          </h1>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-64 h-screen fixed left-0 top-0 text-white flex flex-col overflow-y-auto z-50 transition-colors duration-300 ${
      isDarkMode 
        ? 'bg-[#1e293b] dark:bg-[#0f172a]' 
        : 'bg-[#0055FF]'
    }`}>
      
      {/* --- PHẦN LOGO --- */}
      <div className={`p-5 border-b transition-colors duration-300 ${
        isDarkMode 
          ? 'border-gray-700 bg-gray-800/50' 
          : 'border-blue-500/30 bg-blue-800/20'
      }`}>
        <h1 className="flex flex-col">
          <span className="text-xl font-black uppercase tracking-wide leading-tight text-white">
            SHOP <span className={isDarkMode ? 'text-cyan-400' : 'text-cyan-300'}>MMO Tiện Ích</span>
          </span>
          <span className="text-[10px] text-right font-bold uppercase tracking-[0.2em] opacity-70 mt-1">
            {t('sidebar.subtitle')}
          </span>
        </h1>
      </div>

      {/* Info Select */}
      <div className={`p-4 text-xs space-y-2 border-b transition-colors duration-300 ${
        isDarkMode 
          ? 'border-gray-700' 
          : 'border-blue-500/30'
      }`}>
         <div className="flex justify-between items-center relative">
            <span className="opacity-80">{t('sidebar.language')}</span>
            <div className="relative">
              <button
                onClick={() => setIsLanguageOpen(!isLanguageOpen)}
                className="font-bold flex items-center gap-1 hover:opacity-80 transition"
              >
                {language === 'vi' ? t('common.vietnamese') : t('common.english')}
                <ChevronDown size={10} className={isLanguageOpen ? 'rotate-180 transition-transform' : ''} />
              </button>
              {isLanguageOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsLanguageOpen(false)}></div>
                  <div className={`absolute right-0 top-full mt-1 w-32 rounded-lg shadow-lg border z-50 overflow-hidden ${
                    isDarkMode 
                      ? 'bg-gray-800 border-gray-700' 
                      : 'bg-white border-gray-200'
                  }`}>
                    <button
                      onClick={() => {
                        setLanguage('vi');
                        setIsLanguageOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-xs font-bold transition ${
                        language === 'vi'
                          ? isDarkMode ? 'bg-gray-700 text-white' : 'bg-blue-50 text-blue-700'
                          : isDarkMode ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {t('common.vietnamese')}
                    </button>
                    <button
                      onClick={() => {
                        setLanguage('en');
                        setIsLanguageOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-xs font-bold transition border-t ${
                        isDarkMode ? 'border-gray-700' : 'border-gray-200'
                      } ${
                        language === 'en'
                          ? isDarkMode ? 'bg-gray-700 text-white' : 'bg-blue-50 text-blue-700'
                          : isDarkMode ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {t('common.english')}
                    </button>
                  </div>
                </>
              )}
            </div>
         </div>
         <div className="flex justify-between items-center">
            <span className="opacity-80">{t('sidebar.currency')}</span>
            <span className="font-bold flex items-center gap-1">VND <ChevronDown size={10}/></span>
         </div>
         <div className={`mt-2 pt-2 border-t transition-colors duration-300 ${
           isDarkMode 
             ? 'border-gray-700' 
             : 'border-blue-500/30'
         }`}>
            <span className="block opacity-80">{t('sidebar.balance')}: <span className="text-yellow-300 font-bold">{balance.toLocaleString('vi-VN')}đ</span> - {t('sidebar.discount')}: <span className="text-red-300 font-bold">0%</span></span>
         </div>
      </div>
      
      {/* Menu List */}
      <div className="flex-1 py-4">
        <div className={`px-4 mb-2 text-xs font-bold uppercase tracking-wider transition-colors duration-300 ${
          isDarkMode 
            ? 'opacity-60' 
            : 'opacity-50'
        }`}>{t('sidebar.buyServices')}</div>
        {menuItemsKeys.map((item, index) => {
          const isActive = pathname === item.href;
          const linkContent = (
            <div className={`flex items-center justify-between px-4 py-3 transition group border-l-4 ${
                isActive
                  ? isDarkMode
                    ? 'bg-gray-700/50 border-white'
                    : 'bg-white/10 border-white'
                  : isDarkMode
                    ? 'hover:bg-gray-700/50 border-transparent hover:border-gray-600'
                    : 'hover:bg-white/10 border-transparent hover:border-white'
            }`}>
              <div className="flex items-center gap-3">
                <item.icon size={18} className="opacity-90 group-hover:opacity-100" />
                <span className="font-bold text-sm tracking-wide">{t(item.labelKey)}</span>
              </div>
              {item.hasSub && <ChevronDown size={14} className="opacity-60"/>}
            </div>
          );

          if (item.isExternal) {
            return (
              <a
                key={index}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                {linkContent}
              </a>
            );
          }

          return (
            <Link 
              key={index} 
              href={item.href}
            >
              {linkContent}
            </Link>
          );
        })}

        <div className={`px-4 mt-6 mb-2 text-xs font-bold uppercase tracking-wider transition-colors duration-300 ${
          isDarkMode 
            ? 'opacity-60' 
            : 'opacity-50'
        }`}>{t('sidebar.deposit')}</div>
        <Link 
          href="/deposit" 
          className={`flex items-center gap-3 px-4 py-3 transition border-l-4 ${
            pathname === '/deposit'
              ? isDarkMode
                ? 'bg-gray-700/50 border-white'
                : 'bg-white/10 border-white'
              : isDarkMode
                ? 'hover:bg-gray-700/50 border-transparent hover:border-gray-600'
                : 'hover:bg-white/10 border-transparent hover:border-white'
          }`}
        >
           <CreditCard size={18} />
           <span className="font-bold text-sm tracking-wide">{t('sidebar.bank')}</span>
        </Link>
        <Link 
          href="/invoice" 
          className={`flex items-center gap-3 px-4 py-3 transition border-l-4 ${
            pathname === '/invoice'
              ? isDarkMode
                ? 'bg-gray-700/50 border-white'
                : 'bg-white/10 border-white'
              : isDarkMode
                ? 'hover:bg-gray-700/50 border-transparent hover:border-gray-600'
                : 'hover:bg-white/10 border-transparent hover:border-white'
          }`}
        >
           <Receipt size={18} />
           <span className="font-bold text-sm tracking-wide">{t('sidebar.invoice')}</span>
        </Link>

        <div className={`px-4 mt-6 mb-2 text-xs font-bold uppercase tracking-wider transition-colors duration-300 ${
          isDarkMode 
            ? 'opacity-60' 
            : 'opacity-50'
        }`}>{t('sidebar.other')}</div>
        {otherMenuItemsKeys.map((item, index) => {
          const isActive = pathname === item.href;
          return (
            <Link 
              key={index} 
              href={item.href} 
              className={`flex items-center justify-between px-4 py-3 transition group border-l-4 ${
                isActive
                  ? isDarkMode
                    ? 'bg-gray-700/50 border-white'
                    : 'bg-white/10 border-white'
                  : isDarkMode
                    ? 'hover:bg-gray-700/50 border-transparent hover:border-gray-600'
                    : 'hover:bg-white/10 border-transparent hover:border-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <item.icon size={18} className="opacity-90 group-hover:opacity-100" />
                <span className="font-bold text-sm tracking-wide">{t(item.labelKey)}</span>
              </div>
              {item.hasSub && <ChevronDown size={14} className="opacity-60"/>}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
