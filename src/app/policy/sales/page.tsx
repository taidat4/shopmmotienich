"use client";
import Sidebar from '../../../components/Sidebar';
import Header from '../../../components/Header';
import Footer from '../../../components/Footer';
import { ShoppingCart, CheckCircle, Shield, Clock, CreditCard, Truck, HeadphonesIcon, Award } from 'lucide-react';
import Link from 'next/link';

export default function SalesPolicyPage() {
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
            <span className="text-gray-800 dark:text-white">Chính sách bán hàng</span>
          </div>

          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-8 mb-8 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
            <div className="relative z-10 flex items-center gap-4">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                <ShoppingCart size={32} />
              </div>
              <div>
                <h1 className="text-3xl font-bold mb-2">Chính Sách Bán Hàng</h1>
                <p className="text-blue-100">Cam kết mang đến trải nghiệm mua sắm tuyệt vời nhất</p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="bg-white dark:bg-[#1e293b] rounded-xl shadow-lg p-8 mb-8">
            {/* Lời mở đầu */}
            <div className="border-l-4 border-blue-500 pl-6 mb-8 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-r-lg">
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "Tại Shop MMO Tiện Ích, chúng tôi tin rằng mỗi giao dịch không chỉ đơn thuần là việc mua bán, 
                mà còn là sự khởi đầu của một mối quan hệ tin cậy lâu dài. Chính sách bán hàng của chúng tôi 
                được xây dựng trên nền tảng của sự minh bạch, công bằng và tôn trọng khách hàng."
              </p>
            </div>

            {/* Điều 1 */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <CheckCircle className="text-green-500" size={24} />
                Điều 1: Nguyên tắc bán hàng
              </h2>
              <div className="pl-8 space-y-3 text-gray-600 dark:text-gray-300">
                <p>• <strong>Trung thực:</strong> Mọi thông tin về sản phẩm được cung cấp chính xác, đầy đủ và minh bạch. Chúng tôi không bao giờ phóng đại hay che giấu bất kỳ thông tin nào.</p>
                <p>• <strong>Chất lượng:</strong> 100% sản phẩm được kiểm tra kỹ lưỡng trước khi giao đến tay khách hàng, đảm bảo hoạt động ổn định.</p>
                <p>• <strong>Giá cả:</strong> Cam kết giá tốt nhất thị trường, công khai và không phát sinh bất kỳ phụ phí nào.</p>
                <p>• <strong>Bảo mật:</strong> Thông tin khách hàng được bảo vệ tuyệt đối, không chia sẻ cho bất kỳ bên thứ ba nào.</p>
              </div>
            </div>

            {/* Điều 2 */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <CreditCard className="text-blue-500" size={24} />
                Điều 2: Phương thức thanh toán
              </h2>
              <div className="pl-8 space-y-3 text-gray-600 dark:text-gray-300">
                <p>Shop MMO Tiện Ích hỗ trợ đa dạng phương thức thanh toán để quý khách thuận tiện lựa chọn:</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-800 dark:text-white mb-2">💳 Chuyển khoản ngân hàng</h4>
                    <p className="text-sm">Hỗ trợ tất cả ngân hàng nội địa, xác nhận tự động trong 1-5 phút.</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-800 dark:text-white mb-2">📱 Ví điện tử</h4>
                    <p className="text-sm">MoMo, ZaloPay, VNPay - Thanh toán nhanh chóng, an toàn.</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-800 dark:text-white mb-2">💰 Nạp số dư tài khoản</h4>
                    <p className="text-sm">Nạp tiền vào tài khoản Shop để thanh toán nhanh hơn.</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-800 dark:text-white mb-2">🎁 Mã giảm giá</h4>
                    <p className="text-sm">Áp dụng voucher giảm giá khi thanh toán.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Điều 3 */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <Truck className="text-orange-500" size={24} />
                Điều 3: Giao hàng
              </h2>
              <div className="pl-8 space-y-3 text-gray-600 dark:text-gray-300">
                <p>• <strong>Tự động 24/7:</strong> Hệ thống giao hàng hoàn toàn tự động, khách hàng nhận được sản phẩm ngay sau khi thanh toán thành công.</p>
                <p>• <strong>Email xác nhận:</strong> Thông tin tài khoản được gửi qua email đăng ký và hiển thị trong lịch sử mua hàng.</p>
                <p>• <strong>Hỗ trợ kích hoạt:</strong> Đội ngũ CSKH sẵn sàng hướng dẫn kích hoạt, sử dụng sản phẩm 24/7.</p>
              </div>
            </div>

            {/* Điều 4 */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <Shield className="text-purple-500" size={24} />
                Điều 4: Quyền lợi khách hàng
              </h2>
              <div className="pl-8 space-y-3 text-gray-600 dark:text-gray-300">
                <p>Khi mua hàng tại Shop MMO Tiện Ích, quý khách được đảm bảo:</p>
                <ul className="list-disc pl-6 space-y-2 mt-3">
                  <li>Sản phẩm chính hãng, chất lượng cao</li>
                  <li>Bảo hành theo chính sách của từng sản phẩm (Fulltime hoặc theo thời gian)</li>
                  <li>Hỗ trợ kỹ thuật miễn phí trọn đời</li>
                  <li>Được hoàn tiền nếu sản phẩm không đúng mô tả</li>
                  <li>Tích lũy điểm thưởng cho các đơn hàng tiếp theo</li>
                  <li>Ưu đãi đặc biệt dành cho khách hàng thân thiết</li>
                </ul>
              </div>
            </div>

            {/* Điều 5 */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <Clock className="text-red-500" size={24} />
                Điều 5: Thời gian áp dụng
              </h2>
              <div className="pl-8 space-y-3 text-gray-600 dark:text-gray-300">
                <p>• Chính sách bán hàng này có hiệu lực từ ngày đăng tải và áp dụng cho tất cả khách hàng.</p>
                <p>• Shop MMO Tiện Ích có quyền điều chỉnh chính sách khi cần thiết và sẽ thông báo trước cho khách hàng.</p>
                <p>• Mọi giao dịch trước thời điểm thay đổi sẽ được áp dụng theo chính sách cũ.</p>
              </div>
            </div>

            {/* Lời kết */}
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-6 mt-8">
              <div className="flex items-start gap-4">
                <Award className="text-green-500 flex-shrink-0" size={32} />
                <div>
                  <h3 className="font-bold text-gray-800 dark:text-white mb-2">Lời cam kết</h3>
                  <p className="text-gray-600 dark:text-gray-300 italic">
                    "Chúng tôi không chỉ bán sản phẩm, mà còn bán niềm tin và sự an tâm. Mỗi khách hàng đến với 
                    Shop MMO Tiện Ích đều được đối xử như những người bạn quý, được tư vấn tận tình và hỗ trợ 
                    hết mình. Sự hài lòng của quý khách chính là thước đo thành công của chúng tôi."
                  </p>
                  <p className="text-right mt-4 font-semibold text-gray-700 dark:text-gray-200">— Đội ngũ Shop MMO Tiện Ích</p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact CTA */}
          <div className="bg-white dark:bg-[#1e293b] rounded-xl shadow-lg p-6 text-center">
            <p className="text-gray-600 dark:text-gray-400 mb-4">Nếu có bất kỳ thắc mắc nào về chính sách bán hàng, vui lòng liên hệ:</p>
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























