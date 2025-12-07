"use client";
import Sidebar from '../../../components/Sidebar';
import Header from '../../../components/Header';
import Footer from '../../../components/Footer';
import { Shield, CheckCircle, Clock, AlertTriangle, Star, HeadphonesIcon, Award, Infinity, Calendar, Zap } from 'lucide-react';
import Link from 'next/link';

export default function WarrantyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#F0F2F5] dark:bg-[#0f172a] transition-colors duration-300">
      <Sidebar />
      
      <div className="ml-64 transition-all duration-300">
        <Header />
        
        <main className="p-6 max-w-4xl mx-auto">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-6">
            <Link href="/" className="hover:text-blue-600">Trang chủ</Link>
            <span>/</span>
            <span className="text-gray-800 dark:text-white">Chính sách bảo hành</span>
          </div>

          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-8 mb-8 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
            <div className="relative z-10 flex items-center gap-4">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                <Shield size={32} />
              </div>
              <div>
                <h1 className="text-3xl font-bold mb-2">Chính Sách Bảo Hành</h1>
                <p className="text-purple-100">Bảo hành tận tâm - An tâm sử dụng</p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="bg-white dark:bg-[#1e293b] rounded-xl shadow-lg p-8 mb-8">
            {/* Lời mở đầu */}
            <div className="border-l-4 border-purple-500 pl-6 mb-8 py-2 bg-purple-50 dark:bg-purple-900/20 rounded-r-lg">
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "Bảo hành không chỉ là một chính sách, mà còn là lời hứa của chúng tôi với quý khách. Shop MMO 
                Tiện Ích cam kết đồng hành cùng quý khách trong suốt quá trình sử dụng sản phẩm, sẵn sàng hỗ trợ 
                khi quý khách cần, bất kể ngày đêm."
              </p>
            </div>

            {/* Các loại bảo hành */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
                <Star className="text-yellow-500" size={24} />
                Điều 1: Các gói bảo hành
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Fulltime */}
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-6 border-2 border-green-500 relative">
                  <div className="absolute -top-3 left-4 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                    PHỔ BIẾN NHẤT
                  </div>
                  <div className="flex items-center gap-3 mb-4 mt-2">
                    <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                      <Infinity className="text-white" size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-gray-800 dark:text-white">BH Fulltime</h3>
                      <p className="text-sm text-green-600 dark:text-green-400">Bảo hành trọn đời</p>
                    </div>
                  </div>
                  <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="text-green-500" size={16} />
                      Bảo hành không giới hạn thời gian
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="text-green-500" size={16} />
                      Đổi mới 1-1 nếu tài khoản die
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="text-green-500" size={16} />
                      Hỗ trợ kỹ thuật 24/7
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="text-green-500" size={16} />
                      Ưu tiên xử lý khi có sự cố
                    </li>
                  </ul>
                </div>

                {/* Theo thời gian */}
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                      <Calendar className="text-white" size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-gray-800 dark:text-white">BH Theo thời gian</h3>
                      <p className="text-sm text-blue-600 dark:text-blue-400">1 tháng - 1 năm</p>
                    </div>
                  </div>
                  <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="text-blue-500" size={16} />
                      Bảo hành trong thời gian cam kết
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="text-blue-500" size={16} />
                      Đổi mới nếu lỗi trong thời hạn BH
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="text-blue-500" size={16} />
                      Hỗ trợ kỹ thuật trong giờ hành chính
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="text-blue-500" size={16} />
                      Giá thành phải chăng hơn
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Phạm vi bảo hành */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <CheckCircle className="text-green-500" size={24} />
                Điều 2: Phạm vi bảo hành
              </h2>
              <div className="pl-8 space-y-3 text-gray-600 dark:text-gray-300">
                <p className="font-semibold text-gray-800 dark:text-white">✅ Được bảo hành khi:</p>
                <ul className="list-disc pl-6 space-y-2 mb-4">
                  <li>Tài khoản bị khóa, die không do lỗi người dùng</li>
                  <li>Tài khoản bị thu hồi bởi nhà cung cấp gốc</li>
                  <li>Tài khoản không đăng nhập được do lỗi hệ thống</li>
                  <li>Tính năng premium bị mất khi vẫn còn hạn</li>
                  <li>Các lỗi kỹ thuật từ phía Shop</li>
                </ul>
                
                <p className="font-semibold text-gray-800 dark:text-white">❌ Không bảo hành khi:</p>
                <ul className="list-disc pl-6 space-y-2 text-red-600 dark:text-red-400">
                  <li>Khách hàng tự đổi mật khẩu gốc, email khôi phục</li>
                  <li>Vi phạm điều khoản sử dụng của nhà cung cấp</li>
                  <li>Chia sẻ tài khoản cho người khác sử dụng</li>
                  <li>Sử dụng VPN/Proxy bị cấm (nếu có quy định)</li>
                  <li>Hết thời hạn bảo hành (với gói BH theo thời gian)</li>
                </ul>
              </div>
            </div>

            {/* Quy trình bảo hành */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <Zap className="text-yellow-500" size={24} />
                Điều 3: Quy trình bảo hành nhanh chóng
              </h2>
              <div className="pl-8">
                <div className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-xl p-6">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {[
                      { icon: '📱', title: 'Bước 1', desc: 'Liên hệ CSKH qua Zalo/Hotline' },
                      { icon: '📸', title: 'Bước 2', desc: 'Gửi ảnh lỗi + mã đơn hàng' },
                      { icon: '⚡', title: 'Bước 3', desc: 'CSKH xác minh (5-15 phút)' },
                      { icon: '🎉', title: 'Bước 4', desc: 'Nhận tài khoản mới ngay!' },
                    ].map((step, index) => (
                      <div key={index} className="text-center">
                        <div className="text-4xl mb-2">{step.icon}</div>
                        <h4 className="font-bold text-gray-800 dark:text-white">{step.title}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{step.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Thời gian xử lý */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <Clock className="text-blue-500" size={24} />
                Điều 4: Thời gian xử lý bảo hành
              </h2>
              <div className="pl-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 text-center">
                    <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-1">5-15 phút</div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Giờ hành chính (8h-22h)</p>
                  </div>
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 text-center">
                    <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-1">30 phút - 2h</div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Ngoài giờ (22h-8h)</p>
                  </div>
                  <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4 text-center">
                    <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-1">Tối đa 24h</div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Trường hợp đặc biệt</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Lưu ý */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <AlertTriangle className="text-orange-500" size={24} />
                Điều 5: Lưu ý quan trọng để được bảo hành
              </h2>
              <div className="pl-8 space-y-3">
                {[
                  { icon: '🔐', text: 'KHÔNG đổi mật khẩu gốc của tài khoản' },
                  { icon: '📧', text: 'KHÔNG thay đổi email khôi phục, số điện thoại liên kết' },
                  { icon: '🚫', text: 'KHÔNG chia sẻ tài khoản cho người khác' },
                  { icon: '📱', text: 'Lưu giữ mã đơn hàng để đối chiếu khi cần bảo hành' },
                  { icon: '⚡', text: 'Liên hệ CSKH ngay khi phát hiện lỗi, không chờ đợi' },
                  { icon: '📸', text: 'Chụp ảnh/quay video màn hình lỗi để CSKH hỗ trợ nhanh hơn' },
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg p-3">
                    <span className="text-2xl">{item.icon}</span>
                    <span className="text-gray-700 dark:text-gray-300">{item.text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Cam kết */}
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-6 mt-8">
              <div className="flex items-start gap-4">
                <Award className="text-purple-500 flex-shrink-0" size={32} />
                <div>
                  <h3 className="font-bold text-gray-800 dark:text-white mb-2">Cam kết bảo hành</h3>
                  <p className="text-gray-600 dark:text-gray-300 italic">
                    "Bảo hành là trách nhiệm, không phải ân huệ. Chúng tôi hiểu rằng khi quý khách tin tưởng 
                    mua hàng tại Shop, quý khách đã trao cho chúng tôi một phần niềm tin quý giá. Vì vậy, 
                    bảo hành tại Shop MMO Tiện Ích không chỉ là đổi sản phẩm, mà còn là đổi lại niềm vui 
                    và sự an tâm cho quý khách. Hãy để chúng tôi được phục vụ!"
                  </p>
                  <p className="text-right mt-4 font-semibold text-gray-700 dark:text-gray-200">— Đội ngũ Shop MMO Tiện Ích</p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact CTA */}
          <div className="bg-white dark:bg-[#1e293b] rounded-xl shadow-lg p-6 text-center">
            <p className="text-gray-600 dark:text-gray-400 mb-4">Cần bảo hành? Liên hệ ngay để được hỗ trợ nhanh nhất:</p>
            <div className="flex justify-center gap-4">
              <a href="tel:0965268536" className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold transition">
                📞 096.526.8536
              </a>
              <a href="https://zalo.me/0965268536" target="_blank" className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg font-semibold transition">
                💬 Chat Zalo
              </a>
            </div>
          </div>
        </main>
      </div>
      
      <div className="ml-64">
        <Footer />
      </div>
    </div>
  );
}























