"use client";
import Sidebar from '../../components/Sidebar';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import { Shield, Zap, HeadphonesIcon, Award, Users, Clock, CheckCircle, Star } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#F0F2F5] dark:bg-[#0f172a] transition-colors duration-300">
      <Sidebar />
      
      <div className="ml-64 transition-all duration-300">
        <Header />
        
        <main className="p-6 max-w-6xl mx-auto">
          {/* Hero Section */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-8 mb-8 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2"></div>
            
            <div className="relative z-10">
              <h1 className="text-4xl font-bold mb-4">🏪 SHOP MMO TIỆN ÍCH</h1>
              <p className="text-xl text-blue-100 mb-2">Hệ thống bán tài khoản Premium tự động 24/7</p>
              <p className="text-blue-200">Uy tín - Chất lượng - Giá tốt nhất thị trường</p>
            </div>
          </div>

          {/* Giới thiệu chính */}
          <div className="bg-white dark:bg-[#1e293b] rounded-xl shadow-lg p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
              <Star className="text-yellow-500" />
              Về chúng tôi
            </h2>
            
            <div className="prose dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 space-y-4">
              <p className="text-lg leading-relaxed">
                <strong className="text-blue-600 dark:text-blue-400">Shop MMO Tiện Ích</strong> là đơn vị tiên phong trong lĩnh vực cung cấp tài khoản Premium và các công cụ AI hàng đầu thế giới tại Việt Nam. Với hơn <strong>3 năm kinh nghiệm</strong> và phục vụ <strong>hơn 50.000+ khách hàng</strong>, chúng tôi tự hào mang đến những sản phẩm chất lượng cao với giá cả cạnh tranh nhất thị trường.
              </p>
              
              <p className="leading-relaxed">
                Chúng tôi chuyên cung cấp các tài khoản AI như <strong>ChatGPT Plus, Claude Pro, Gemini Advanced, Midjourney, Cursor AI</strong> và nhiều công cụ sáng tạo khác. Bên cạnh đó, Shop còn có các tài khoản giải trí như <strong>Netflix, Spotify, YouTube Premium</strong> để đáp ứng mọi nhu cầu của khách hàng.
              </p>
              
              <p className="leading-relaxed">
                Với phương châm <em>"Khách hàng là trung tâm"</em>, chúng tôi cam kết mang đến trải nghiệm mua sắm tuyệt vời nhất với hệ thống hoàn toàn tự động, giao hàng ngay lập tức và chính sách bảo hành rõ ràng, minh bạch.
              </p>
            </div>
          </div>

          {/* Tại sao chọn chúng tôi */}
          <div className="bg-white dark:bg-[#1e293b] rounded-xl shadow-lg p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
              <Award className="text-orange-500" />
              Tại sao chọn Shop MMO Tiện Ích?
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-6 text-center">
                <div className="w-14 h-14 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="text-white" size={28} />
                </div>
                <h3 className="font-bold text-gray-800 dark:text-white mb-2">Bảo hành Fulltime</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Lỗi 1 đổi 1, hỗ trợ 24/7 không giới hạn thời gian</p>
              </div>
              
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-6 text-center">
                <div className="w-14 h-14 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Zap className="text-white" size={28} />
                </div>
                <h3 className="font-bold text-gray-800 dark:text-white mb-2">Giao hàng tự động</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Nhận tài khoản ngay sau khi thanh toán thành công</p>
              </div>
              
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-6 text-center">
                <div className="w-14 h-14 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <HeadphonesIcon className="text-white" size={28} />
                </div>
                <h3 className="font-bold text-gray-800 dark:text-white mb-2">Hỗ trợ nhiệt tình</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Đội ngũ CSKH sẵn sàng giải đáp mọi thắc mắc</p>
              </div>
              
              <div className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-xl p-6 text-center">
                <div className="w-14 h-14 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Award className="text-white" size={28} />
                </div>
                <h3 className="font-bold text-gray-800 dark:text-white mb-2">Giá tốt nhất</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Cam kết giá rẻ nhất, hoàn tiền nếu tìm được nơi rẻ hơn</p>
              </div>
            </div>
          </div>

          {/* Thống kê */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white dark:bg-[#1e293b] rounded-xl shadow-lg p-6 text-center">
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-1">50K+</div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Khách hàng tin tưởng</p>
            </div>
            <div className="bg-white dark:bg-[#1e293b] rounded-xl shadow-lg p-6 text-center">
              <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-1">100K+</div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Đơn hàng thành công</p>
            </div>
            <div className="bg-white dark:bg-[#1e293b] rounded-xl shadow-lg p-6 text-center">
              <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-1">200+</div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Sản phẩm đa dạng</p>
            </div>
            <div className="bg-white dark:bg-[#1e293b] rounded-xl shadow-lg p-6 text-center">
              <div className="text-3xl font-bold text-orange-600 dark:text-orange-400 mb-1">99%</div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Khách hài lòng</p>
            </div>
          </div>

          {/* Cam kết */}
          <div className="bg-white dark:bg-[#1e293b] rounded-xl shadow-lg p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
              <CheckCircle className="text-green-500" />
              Cam kết của chúng tôi
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                'Sản phẩm chính hãng 100%, không fake, không scam',
                'Bảo hành trọn đời với các gói Fulltime',
                'Hoàn tiền 100% nếu không hài lòng trong 24h đầu',
                'Hỗ trợ kỹ thuật miễn phí, hướng dẫn sử dụng chi tiết',
                'Giá cả minh bạch, không phát sinh phụ phí',
                'Bảo mật thông tin khách hàng tuyệt đối',
                'Cập nhật sản phẩm mới liên tục',
                'Ưu đãi đặc biệt cho khách hàng thân thiết'
              ].map((item, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <CheckCircle className="text-green-500 flex-shrink-0 mt-0.5" size={20} />
                  <span className="text-gray-700 dark:text-gray-300">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Thông tin liên hệ */}
          <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-xl p-8 text-white">
            <h2 className="text-2xl font-bold mb-4">📞 Liên hệ với chúng tôi</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="mb-2"><strong>Hotline:</strong> 096.526.8536 / 039.395.9643</p>
                <p className="mb-2"><strong>Zalo:</strong> 0965.268.536</p>
                <p className="mb-2"><strong>Email:</strong> support@shopmmotienich.com</p>
              </div>
              <div>
                <p className="mb-2"><strong>Địa chỉ:</strong> Hoài Đức - Hà Nội - Việt Nam</p>
                <p className="mb-2"><strong>Thời gian làm việc:</strong> 24/7</p>
                <p className="mb-2"><strong>Fanpage:</strong> Shop MMO Tiện Ích</p>
              </div>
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























