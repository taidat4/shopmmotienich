"use client";
import { Facebook, Phone, Instagram, Mail, CreditCard, Truck, DollarSign, X } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [showContactPopup, setShowContactPopup] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      alert('Đăng ký nhận tin thành công!');
      setEmail('');
    }
  };

  return (
    <footer className="bg-gray-100 dark:bg-[#1e293b] border-t-2 border-orange-500 mt-12">
      {/* Carousel Navigation (if needed) */}
      <div className="flex justify-center items-center py-4 bg-white dark:bg-[#1e293b]">
        <div className="flex gap-2 items-center">
          <button className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center hover:bg-blue-600 transition">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex gap-1">
            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
            <div className="w-2 h-2 rounded-full bg-gray-300"></div>
            <div className="w-2 h-2 rounded-full bg-gray-300"></div>
          </div>
          <button className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center hover:bg-blue-600 transition">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Thông tin về Shop MMO TIỆN ÍCH */}
          <div>
            <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-4 text-lg">Thông tin về MMO TIỆN ÍCH</h3>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <li>Account Premium Giá Mềm</li>
              <li>Cung cấp các loại tài khoản AI giá rẻ</li>
              <li className="pt-2">Địa Chỉ : Hoài Đức - Hà Nội - Việt Nam</li>
              <li className="font-bold text-blue-600 dark:text-blue-400">Hotline : 039.395.9643/096.526.8536</li>
            </ul>
          </div>

          {/* Liên kết */}
          <div>
            <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-4 text-lg">Liên kết</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/" className="text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition">
                  Trang chủ
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition">
                  Giới thiệu
                </Link>
              </li>
              <li>
                <Link href="/news" className="text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition">
                  Tin tức
                </Link>
              </li>
              <li>
                <button 
                  onClick={() => setShowContactPopup(true)}
                  className="text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition"
                >
                  Liên hệ
                </button>
              </li>
            </ul>
          </div>

          {/* Chính sách */}
          <div>
            <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-4 text-lg">Chính sách</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/policy/sales" className="text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition">
                  Chính sách bán hàng
                </Link>
              </li>
              <li>
                <Link href="/policy/refund" className="text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition">
                  Chính sách hoàn tiền
                </Link>
              </li>
              <li>
                <Link href="/policy/warranty" className="text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition">
                  Chính sách bảo hành
                </Link>
              </li>
            </ul>
          </div>

          {/* Fanpage */}
          <div>
            <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-4 text-lg">Fanpage</h3>
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                  D
                </div>
                <div>
                  <p className="font-bold text-sm text-gray-800 dark:text-gray-200">Shop MMO Tiện Ích</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">500.000 người theo dõi</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="flex-1 bg-blue-600 text-white text-xs py-2 px-3 rounded flex items-center justify-center gap-1 hover:bg-blue-700 transition">
                  <Facebook size={14} />
                  Theo dõi Trang
                </button>
                <button className="flex-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs py-2 px-3 rounded flex items-center justify-center gap-1 hover:bg-gray-300 dark:hover:bg-gray-600 transition">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                  </svg>
                  Chia sẻ
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-gray-300 dark:border-gray-700 pt-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            {/* Phương thức thanh toán */}
            <div>
              <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-4 text-lg">Phương thức thanh toán</h3>
              <div className="flex flex-wrap gap-3">
                <button className="bg-blue-600 text-white px-4 py-2 rounded text-sm font-semibold hover:bg-blue-700 transition">
                  ATM
                </button>
                <button className="bg-green-500 text-white px-4 py-2 rounded text-sm font-semibold flex items-center gap-2 hover:bg-green-600 transition">
                  <Truck size={16} />
                  COD
                </button>
                <button className="bg-gradient-to-r from-blue-500 to-red-500 text-white px-4 py-2 rounded text-sm font-semibold hover:opacity-90 transition">
                  MoMo
                </button>
                <button className="bg-yellow-500 text-white px-4 py-2 rounded text-sm font-semibold flex items-center gap-2 hover:bg-yellow-600 transition">
                  <DollarSign size={16} />
                  Trả góp
                </button>
              </div>
            </div>

            {/* Kết nối với chúng tôi */}
            <div>
              <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-4 text-lg">Kết nối với chúng tôi</h3>
              <div className="flex gap-3 mb-4">
                <a href="#" className="w-10 h-10 bg-blue-500 text-white rounded-full flex items-center justify-center hover:bg-blue-600 transition">
                  <Phone size={20} />
                </a>
                <a href="#" className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center hover:bg-blue-700 transition">
                  <Facebook size={20} />
                </a>
                <a href="#" className="w-10 h-10 bg-black text-white rounded-full flex items-center justify-center hover:bg-gray-800 transition">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-.88-.05 6.33 6.33 0 000 12.66 6.34 6.34 0 006.33-6.33V7.4a5.1 5.1 0 003.77 1.28z"/>
                  </svg>
                </a>
                <a href="#" className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full flex items-center justify-center hover:opacity-90 transition">
                  <Instagram size={20} />
                </a>
                <a href="#" className="w-10 h-10 bg-blue-400 text-white rounded-full flex items-center justify-center hover:bg-blue-500 transition">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.14.18-.357.295-.6.295-.002 0-.003 0-.005 0l.213-3.054 5.56-5.022c.24-.213-.054-.334-.373-.121l-6.869 4.326-2.96-.924c-.64-.203-.658-.64.135-.954l11.566-4.458c.538-.196 1.006.128.832.941z"/>
                  </svg>
                </a>
              </div>
              <div className="flex gap-2">
                <img src="https://images.dmca.com/Badges/dmca_protected_sml_120n.png" alt="DMCA Protected" className="h-6" />
                <img src="https://images.dmca.com/Badges/_dmca_premi_badge_4.png" alt="DMCA" className="h-6" />
              </div>
            </div>

            {/* Đăng ký nhận tin */}
            <div>
              <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-4 text-lg">Đăng ký nhận tin</h3>
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email của bạn"
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  className="bg-red-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-red-700 transition"
                >
                  Đăng ký
                </button>
              </form>
            </div>
          </div>

          {/* Copyright */}
          <div className="border-t border-gray-300 dark:border-gray-700 pt-4 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              © Convert bởi shopmmotienich | Tài khoản giá tốt
            </p>
          </div>
        </div>
      </div>

      {/* Contact Popup */}
      {showContactPopup && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999]" onClick={() => setShowContactPopup(false)}>
          <div 
            className="bg-white dark:bg-[#1e293b] rounded-xl shadow-2xl w-full max-w-md mx-4 overflow-hidden animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="relative p-6 pb-4">
              <button 
                onClick={() => setShowContactPopup(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition"
              >
                <X size={24} />
              </button>
              
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                  <Phone className="text-red-500" size={32} />
                </div>
              </div>
              
              <h3 className="text-xl font-bold text-center text-gray-800 dark:text-white">
                Liên hệ hỗ trợ
              </h3>
            </div>

            {/* Content */}
            <div className="px-6 pb-6">
              <p className="text-center text-gray-600 dark:text-gray-400 mb-6">
                Nếu gặp vấn đề hãy liên hệ trực tiếp số điện thoại hoặc zalo:
              </p>
              
              <div className="space-y-3 mb-6">
                <a 
                  href="tel:0965268536" 
                  className="flex items-center justify-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-lg hover:text-blue-700 transition"
                >
                  <Phone size={20} />
                  096.526.8536
                </a>
                <a 
                  href="tel:0393959643" 
                  className="flex items-center justify-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-lg hover:text-blue-700 transition"
                >
                  <Phone size={20} />
                  039.395.9643
                </a>
              </div>

              {/* Buttons */}
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowContactPopup(false)}
                  className="flex-1 py-3 px-4 border border-gray-300 dark:border-gray-600 rounded-full text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                >
                  Đóng
                </button>
                <a 
                  href="https://zalo.me/0965268536"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-3 px-4 bg-blue-500 hover:bg-blue-600 text-white rounded-full font-semibold text-center transition"
                >
                  Chat Zalo
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}



