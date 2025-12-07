"use client";
import Sidebar from '../../../components/Sidebar';
import Header from '../../../components/Header';
import Footer from '../../../components/Footer';
import { RefreshCcw, CheckCircle, XCircle, Clock, AlertTriangle, FileText, HeadphonesIcon, Heart } from 'lucide-react';
import Link from 'next/link';

export default function RefundPolicyPage() {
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
            <span className="text-gray-800 dark:text-white">Chính sách hoàn tiền</span>
          </div>

          {/* Header */}
          <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl p-8 mb-8 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
            <div className="relative z-10 flex items-center gap-4">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                <RefreshCcw size={32} />
              </div>
              <div>
                <h1 className="text-3xl font-bold mb-2">Chính Sách Hoàn Tiền</h1>
                <p className="text-green-100">Bảo vệ quyền lợi khách hàng là ưu tiên hàng đầu</p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="bg-white dark:bg-[#1e293b] rounded-xl shadow-lg p-8 mb-8">
            {/* Lời mở đầu */}
            <div className="border-l-4 border-green-500 pl-6 mb-8 py-2 bg-green-50 dark:bg-green-900/20 rounded-r-lg">
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "Chúng tôi hiểu rằng đôi khi mọi thứ không diễn ra như kỳ vọng. Chính vì vậy, Shop MMO Tiện Ích 
                xây dựng chính sách hoàn tiền minh bạch, công bằng, để quý khách hoàn toàn yên tâm khi mua sắm. 
                Sự tin tưởng của quý khách là tài sản quý giá nhất mà chúng tôi gìn giữ."
              </p>
            </div>

            {/* Điều kiện hoàn tiền */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <CheckCircle className="text-green-500" size={24} />
                Điều 1: Các trường hợp được hoàn tiền 100%
              </h2>
              <div className="pl-8 space-y-4 text-gray-600 dark:text-gray-300">
                <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 border-l-4 border-green-500">
                  <h4 className="font-semibold text-green-700 dark:text-green-400 mb-2">✅ Sản phẩm không hoạt động</h4>
                  <p className="text-sm">Tài khoản không thể đăng nhập, bị khóa ngay từ đầu mà không phải do lỗi của khách hàng.</p>
                </div>
                <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 border-l-4 border-green-500">
                  <h4 className="font-semibold text-green-700 dark:text-green-400 mb-2">✅ Sản phẩm không đúng mô tả</h4>
                  <p className="text-sm">Tài khoản nhận được khác với thông tin đã đăng (sai gói, sai loại, thiếu tính năng).</p>
                </div>
                <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 border-l-4 border-green-500">
                  <h4 className="font-semibold text-green-700 dark:text-green-400 mb-2">✅ Giao dịch trùng lặp</h4>
                  <p className="text-sm">Hệ thống lỗi dẫn đến việc trừ tiền nhiều lần cho cùng một đơn hàng.</p>
                </div>
                <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 border-l-4 border-green-500">
                  <h4 className="font-semibold text-green-700 dark:text-green-400 mb-2">✅ Hết hàng sau khi thanh toán</h4>
                  <p className="text-sm">Trường hợp hiếm gặp khi sản phẩm hết hàng ngay sau khi khách thanh toán thành công.</p>
                </div>
              </div>
            </div>

            {/* Không hoàn tiền */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <XCircle className="text-red-500" size={24} />
                Điều 2: Các trường hợp không áp dụng hoàn tiền
              </h2>
              <div className="pl-8 space-y-4 text-gray-600 dark:text-gray-300">
                <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 border-l-4 border-red-500">
                  <h4 className="font-semibold text-red-700 dark:text-red-400 mb-2">❌ Lỗi do khách hàng</h4>
                  <p className="text-sm">Tài khoản bị khóa do khách hàng vi phạm điều khoản sử dụng của nhà cung cấp (đổi pass gốc, sử dụng sai mục đích, chia sẻ tài khoản...).</p>
                </div>
                <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 border-l-4 border-red-500">
                  <h4 className="font-semibold text-red-700 dark:text-red-400 mb-2">❌ Đã sử dụng sản phẩm</h4>
                  <p className="text-sm">Tài khoản đã được sử dụng (đăng nhập, thay đổi thông tin, sử dụng dịch vụ) quá 24 giờ mà không có lỗi từ Shop.</p>
                </div>
                <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 border-l-4 border-red-500">
                  <h4 className="font-semibold text-red-700 dark:text-red-400 mb-2">❌ Thay đổi ý định</h4>
                  <p className="text-sm">Khách hàng đổi ý không muốn sử dụng sau khi đã nhận sản phẩm hoạt động bình thường.</p>
                </div>
                <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 border-l-4 border-red-500">
                  <h4 className="font-semibold text-red-700 dark:text-red-400 mb-2">❌ Quá thời hạn yêu cầu</h4>
                  <p className="text-sm">Yêu cầu hoàn tiền sau 7 ngày kể từ ngày mua (trừ các gói bảo hành Fulltime).</p>
                </div>
              </div>
            </div>

            {/* Quy trình */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <FileText className="text-blue-500" size={24} />
                Điều 3: Quy trình yêu cầu hoàn tiền
              </h2>
              <div className="pl-8">
                <div className="relative">
                  {[
                    { step: 1, title: 'Liên hệ CSKH', desc: 'Gọi điện hoặc nhắn tin Zalo cho đội ngũ hỗ trợ, cung cấp mã đơn hàng và lý do hoàn tiền.' },
                    { step: 2, title: 'Cung cấp bằng chứng', desc: 'Gửi ảnh/video chụp màn hình lỗi, thông tin đơn hàng để xác minh.' },
                    { step: 3, title: 'Xác nhận & Xử lý', desc: 'Đội ngũ CSKH xác nhận và xử lý trong vòng 24 giờ làm việc.' },
                    { step: 4, title: 'Nhận tiền hoàn', desc: 'Tiền được hoàn về số dư tài khoản Shop hoặc chuyển khoản trực tiếp.' },
                  ].map((item, index) => (
                    <div key={index} className="flex gap-4 mb-6 last:mb-0">
                      <div className="flex flex-col items-center">
                        <div className="w-10 h-10 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold">
                          {item.step}
                        </div>
                        {index < 3 && <div className="w-0.5 h-full bg-blue-200 dark:bg-blue-800 mt-2"></div>}
                      </div>
                      <div className="flex-1 pb-6">
                        <h4 className="font-semibold text-gray-800 dark:text-white mb-1">{item.title}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Thời gian */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <Clock className="text-orange-500" size={24} />
                Điều 4: Thời gian xử lý hoàn tiền
              </h2>
              <div className="pl-8">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-100 dark:bg-gray-800">
                      <th className="border border-gray-200 dark:border-gray-700 px-4 py-3 text-left text-gray-800 dark:text-white">Phương thức</th>
                      <th className="border border-gray-200 dark:border-gray-700 px-4 py-3 text-left text-gray-800 dark:text-white">Thời gian</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-600 dark:text-gray-300">
                    <tr>
                      <td className="border border-gray-200 dark:border-gray-700 px-4 py-3">Hoàn về số dư Shop</td>
                      <td className="border border-gray-200 dark:border-gray-700 px-4 py-3 text-green-600 dark:text-green-400 font-semibold">Ngay lập tức</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 dark:border-gray-700 px-4 py-3">Chuyển khoản ngân hàng</td>
                      <td className="border border-gray-200 dark:border-gray-700 px-4 py-3">1-3 ngày làm việc</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 dark:border-gray-700 px-4 py-3">Ví MoMo/ZaloPay</td>
                      <td className="border border-gray-200 dark:border-gray-700 px-4 py-3">1-2 ngày làm việc</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Lưu ý */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <AlertTriangle className="text-yellow-500" size={24} />
                Điều 5: Lưu ý quan trọng
              </h2>
              <div className="pl-8 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4 space-y-2 text-gray-600 dark:text-gray-300">
                <p>⚠️ Vui lòng không đổi mật khẩu gốc của tài khoản để đảm bảo quyền lợi bảo hành.</p>
                <p>⚠️ Lưu giữ thông tin đơn hàng, email xác nhận để đối chiếu khi cần.</p>
                <p>⚠️ Liên hệ CSKH ngay khi phát hiện lỗi, không nên chờ đợi lâu.</p>
                <p>⚠️ Mỗi đơn hàng chỉ được yêu cầu hoàn tiền một lần.</p>
              </div>
            </div>

            {/* Lời kết */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-6 mt-8">
              <div className="flex items-start gap-4">
                <Heart className="text-red-500 flex-shrink-0" size={32} />
                <div>
                  <h3 className="font-bold text-gray-800 dark:text-white mb-2">Tâm huyết của chúng tôi</h3>
                  <p className="text-gray-600 dark:text-gray-300 italic">
                    "Hoàn tiền không phải là điều chúng tôi mong muốn, nhưng khi cần thiết, chúng tôi sẽ thực hiện 
                    nhanh chóng và công bằng nhất. Mục tiêu của Shop MMO Tiện Ích là mang đến sản phẩm tốt để quý 
                    khách không bao giờ phải nghĩ đến việc hoàn tiền. Nhưng nếu có bất kỳ sự cố nào, hãy yên tâm - 
                    chúng tôi luôn đứng về phía quý khách."
                  </p>
                  <p className="text-right mt-4 font-semibold text-gray-700 dark:text-gray-200">— Đội ngũ Shop MMO Tiện Ích</p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact CTA */}
          <div className="bg-white dark:bg-[#1e293b] rounded-xl shadow-lg p-6 text-center">
            <p className="text-gray-600 dark:text-gray-400 mb-4">Cần hỗ trợ hoàn tiền? Liên hệ ngay:</p>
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























