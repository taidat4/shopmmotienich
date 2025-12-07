"use client";
import { Phone, MessageCircle, Mail, X } from 'lucide-react';
import { useState } from 'react';

export default function FloatingIcons() {
  const [isHovered, setIsHovered] = useState<string | null>(null);
  const [showPhonePopup, setShowPhonePopup] = useState(false);

  const icons = [
    {
      id: 'phone',
      icon: Phone,
      color: 'bg-red-500 hover:bg-red-600',
      label: 'Gọi điện',
      isPopup: true
    },
    {
      id: 'zalo',
      icon: MessageCircle,
      color: 'bg-blue-500 hover:bg-blue-600',
      link: 'https://zalo.me/g/fkwiwr006',
      label: 'Zalo',
      isLink: true
    },
    {
      id: 'email',
      icon: Mail,
      color: 'bg-green-500 hover:bg-green-600',
      link: 'mailto:ntaidat403@gmail.com',
      label: 'Email',
      isLink: true
    }
  ];

  const handleClick = (item: any, e: React.MouseEvent) => {
    if (item.isPopup) {
      e.preventDefault();
      setShowPhonePopup(true);
    }
  };

  return (
    <>
      <div className="flex items-center gap-2 relative">
        {icons.map((item) => {
          const Icon = item.icon;
          
          if (item.isPopup) {
            return (
              <button
                key={item.id}
                onClick={(e) => handleClick(item, e)}
                className={`${item.color} w-10 h-10 rounded-full flex items-center justify-center text-white shadow-md transition-all duration-300 transform hover:scale-110 relative group`}
                onMouseEnter={() => setIsHovered(item.id)}
                onMouseLeave={() => setIsHovered(null)}
              >
                <Icon size={18} />
                {isHovered === item.id && (
                  <span className="absolute top-full mt-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                    {item.label}
                  </span>
                )}
              </button>
            );
          }
          
          return (
            <a
              key={item.id}
              href={item.link}
              target={item.id === 'zalo' ? '_blank' : undefined}
              rel={item.id === 'zalo' ? 'noopener noreferrer' : undefined}
              className={`${item.color} w-10 h-10 rounded-full flex items-center justify-center text-white shadow-md transition-all duration-300 transform hover:scale-110 relative group`}
              onMouseEnter={() => setIsHovered(item.id)}
              onMouseLeave={() => setIsHovered(null)}
            >
              <Icon size={18} />
              {isHovered === item.id && (
                <span className="absolute top-full mt-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                  {item.label}
                </span>
              )}
            </a>
          );
        })}
      </div>

      {/* POPUP LIÊN HỆ */}
      {showPhonePopup && (
        <>
          <div 
            className="fixed inset-0 bg-black/50 z-[100]"
            onClick={() => setShowPhonePopup(false)}
          ></div>
          
          <div className="fixed inset-0 flex items-center justify-center z-[101] p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 relative animate-in fade-in zoom-in-95 duration-200">
              <button 
                onClick={() => setShowPhonePopup(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition"
              >
                <X size={20} />
              </button>

              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                  <Phone size={32} className="text-red-500" />
                </div>
              </div>

              <h3 className="text-xl font-bold text-gray-800 text-center mb-4">
                Liên hệ hỗ trợ
              </h3>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <p className="text-gray-700 text-center leading-relaxed">
                  Nếu gặp vấn đề hãy liên hệ trực tiếp số điện thoại hoặc zalo:
                </p>
                <div className="mt-3 space-y-2">
                  <a 
                    href="tel:0965268536" 
                    className="block text-center text-xl font-bold text-blue-600 hover:text-blue-700 transition"
                  >
                    📞 096.526.8536
                  </a>
                  <a 
                    href="tel:0393959643" 
                    className="block text-center text-xl font-bold text-blue-600 hover:text-blue-700 transition"
                  >
                    📞 039.395.9643
                  </a>
                </div>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => setShowPhonePopup(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-xl text-gray-700 font-bold hover:bg-gray-50 transition"
                >
                  Đóng
                </button>
                <a 
                  href="https://zalo.me/0965268536"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 px-4 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-bold shadow-lg transition text-center"
                >
                  Chat Zalo
                </a>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
