"use client";
import { useState, useEffect } from 'react';
import { ShoppingBag } from 'lucide-react';

// Danh sách họ Việt Nam
const hoVietNam = [
  'Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Huỳnh', 'Phan', 'Vũ', 'Võ', 
  'Đặng', 'Bùi', 'Đỗ', 'Hồ', 'Ngô', 'Dương', 'Lý', 'Đinh', 'Trương'
];

// Danh sách tên đệm
const tenDem = [
  'Văn', 'Thị', 'Hữu', 'Đức', 'Minh', 'Quốc', 'Thanh', 'Hoàng', 'Xuân', 
  'Thu', 'Ngọc', 'Kim', 'Bảo', 'Gia', 'Phúc', 'Hải', 'Anh', 'Tuấn'
];

// Danh sách tên
const tenChinh = [
  'Anh', 'Hùng', 'Dũng', 'Hải', 'Nam', 'Long', 'Phong', 'Khang', 'Đạt', 'Tùng',
  'Linh', 'Hà', 'Mai', 'Lan', 'Hương', 'Trang', 'Ngân', 'Thảo', 'Vy', 'Nhi',
  'Tuấn', 'Kiệt', 'Minh', 'Quân', 'Bảo', 'Phúc', 'Tài', 'Lộc', 'Thành', 'Vinh'
];

// Danh sách sản phẩm phổ biến
const sanPhamHot = [
  { name: 'ChatGPT Plus', image: 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg' },
  { name: 'Claude Pro', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/Anthropic_logo.svg/1200px-Anthropic_logo.svg.png' },
  { name: 'Gemini Advanced', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Google_Gemini_logo.svg/1200px-Google_Gemini_logo.svg.png' },
  { name: 'Canva Pro', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/Canva_icon_2021.svg/1200px-Canva_icon_2021.svg.png' },
  { name: 'Netflix Premium', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/Netflix_2015_logo.svg/1200px-Netflix_2015_logo.svg.png' },
  { name: 'Spotify Premium', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/84/Spotify_icon.svg/1200px-Spotify_icon.svg.png' },
  { name: 'YouTube Premium', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/YouTube_full-color_icon_%282017%29.svg/1200px-YouTube_full-color_icon_%282017%29.svg.png' },
  { name: 'Midjourney', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e6/Midjourney_Emblem.png/800px-Midjourney_Emblem.png' },
  { name: 'Cursor Pro', image: 'https://cursor.sh/brand/icon.svg' },
  { name: 'Adobe Creative Cloud', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Adobe_Creative_Cloud_rainbow_icon.svg/1200px-Adobe_Creative_Cloud_rainbow_icon.svg.png' },
  { name: 'Google One 2TB', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Google_One_icon.svg/1200px-Google_One_icon.svg.png' },
  { name: 'Grok AI', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Grok_logo.svg/1200px-Grok_logo.svg.png' },
];

// Random từ mảng
function randomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Tạo tên ngẫu nhiên
function generateRandomName(): string {
  return `${randomFrom(hoVietNam)} ${randomFrom(tenDem)} ${randomFrom(tenChinh)}`;
}

// Tạo thời gian ngẫu nhiên
function generateRandomTime(): string {
  const minutes = Math.floor(Math.random() * 10) + 1;
  return `${minutes} phút trước`;
}

export default function FakePurchaseNotification() {
  const [isVisible, setIsVisible] = useState(false);
  const [notification, setNotification] = useState({
    name: '',
    product: { name: '', image: '' },
    time: ''
  });

  useEffect(() => {
    // Hiển thị notification đầu tiên sau 5 giây
    const initialTimeout = setTimeout(() => {
      showNotification();
    }, 5000);

    return () => clearTimeout(initialTimeout);
  }, []);

  const showNotification = () => {
    // Tạo notification mới
    setNotification({
      name: generateRandomName(),
      product: randomFrom(sanPhamHot),
      time: generateRandomTime()
    });
    setIsVisible(true);

    // Ẩn sau 5 giây
    setTimeout(() => {
      setIsVisible(false);
      
      // Hiện lại sau 8-15 giây
      const nextDelay = Math.floor(Math.random() * 7000) + 8000;
      setTimeout(showNotification, nextDelay);
    }, 5000);
  };

  return (
    <div
      className={`fixed bottom-6 right-20 z-[9989] transition-all duration-500 ${
        isVisible
          ? 'opacity-100 translate-x-0'
          : 'opacity-0 translate-x-full pointer-events-none'
      }`}
    >
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-2.5 flex items-center gap-2 max-w-[260px]">
        {/* Product Image */}
        <div className="w-10 h-10 rounded-md bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 flex items-center justify-center flex-shrink-0 overflow-hidden">
          {notification.product.image ? (
            <img 
              src={notification.product.image} 
              alt={notification.product.name}
              className="w-9 h-9 object-contain"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
                (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
              }}
            />
          ) : null}
          <ShoppingBag className="w-5 h-5 text-orange-500 hidden" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className="text-xs">
            <span className="font-semibold text-gray-700 dark:text-white">{notification.name}</span>
            <span className="text-gray-400 dark:text-gray-500"> vừa mua</span>
          </p>
          <p className="text-xs font-semibold text-orange-500 dark:text-orange-400 truncate">
            {notification.product.name}
          </p>
        </div>

        {/* Close button */}
        <button
          onClick={() => setIsVisible(false)}
          className="text-gray-300 hover:text-gray-500 dark:hover:text-gray-300 text-sm p-0.5 -mr-1"
        >
          ×
        </button>
      </div>
    </div>
  );
}























