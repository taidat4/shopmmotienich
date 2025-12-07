"use client";
import Sidebar from '../../components/Sidebar';
import Header from '../../components/Header';
import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { CheckCircle2, Clock, Copy, Loader2, Smartphone, Camera, ArrowLeft, Package } from 'lucide-react';

export default function CheckoutPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const invoiceCode = searchParams.get('code');
  
  const [invoiceData, setInvoiceData] = useState<any>(null);
  const [invoiceStatus, setInvoiceStatus] = useState<'PENDING' | 'PAID' | 'EXPIRED'>('PENDING');
  const [loading, setLoading] = useState(true);

  // Thông tin ngân hàng
  const MY_BANK_INFO = {
    bankId: "MB",
    bankName: "MB Bank",
    accountNo: "0965268536", 
    accountName: "NGUYEN TAI THINH",
    logo: "https://cdn.haitrieu.com/wp-content/uploads/2022/02/Logo-MB-Bank-MBB.png"
  };

  // Fetch thông tin hóa đơn
  useEffect(() => {
    if (!invoiceCode) {
      router.push('/');
      return;
    }

    const fetchInvoice = async () => {
      try {
        const response = await fetch(`/api/invoice/status?code=${invoiceCode}`);
        const data = await response.json();
        
        if (data.success && data.invoice) {
          setInvoiceData(data.invoice);
          setInvoiceStatus(data.invoice.status === 'PAID' ? 'PAID' : 'PENDING');
        } else {
          alert('Không tìm thấy hóa đơn!');
          router.push('/');
        }
      } catch (error) {
        console.error('Error fetching invoice:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchInvoice();
  }, [invoiceCode, router]);

  // Polling check trạng thái thanh toán
  useEffect(() => {
    if (!invoiceData || invoiceStatus === 'PAID') return;

    const checkStatus = async () => {
      try {
        const response = await fetch(`/api/invoice/status?code=${invoiceCode}`);
        const data = await response.json();
        
        if (data.success && data.invoice) {
          if (data.invoice.status === 'PAID') {
            setInvoiceStatus('PAID');
          }
        }
      } catch (error) {
        console.error('Error checking status:', error);
      }
    };

    const interval = setInterval(checkStatus, 5000); // Check mỗi 5s
    return () => clearInterval(interval);
  }, [invoiceData, invoiceStatus, invoiceCode]);

  // Hàm copy
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert(`Đã copy: ${text}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F0F2F5] dark:bg-[#0f172a] flex items-center justify-center">
        <div className="text-center">
          <Loader2 size={48} className="animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Đang tải thông tin hóa đơn...</p>
        </div>
      </div>
    );
  }

  if (!invoiceData) {
    return (
      <div className="min-h-screen bg-[#F0F2F5] dark:bg-[#0f172a] flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-400 mb-4">Không tìm thấy hóa đơn</p>
          <button 
            onClick={() => router.push('/')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Về trang chủ
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F0F2F5] dark:bg-[#0f172a] transition-colors duration-300">
      <Sidebar />
      
      <div className="ml-64 transition-all duration-300">
        <Header />
        
        <main className="p-6 flex flex-col items-center min-h-[calc(100vh-80px)]">
          {/* Back button */}
          <div className="w-full max-w-5xl mb-4">
            <button 
              onClick={() => router.back()}
              className="text-sm text-gray-500 hover:text-blue-500 flex items-center gap-1"
            >
              <ArrowLeft size={16} />
              Quay lại
            </button>
          </div>

          {/* Thông tin sản phẩm đang mua */}
          {invoiceData.productName && (
            <div className="w-full max-w-5xl mb-4">
              <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg p-4 flex items-center gap-4">
                <Package size={24} />
                <div>
                  <p className="font-bold text-lg">{invoiceData.productName}</p>
                  <p className="text-sm opacity-90">
                    Gói: {invoiceData.plan || 'CHÍNH CHỦ'} | Thời gian: {invoiceData.duration || '1 THÁNG'} | SL: {invoiceData.quantity || 1}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Giao diện thanh toán */}
          <div className="w-full max-w-5xl animate-in zoom-in-95 duration-300">
            <div className="bg-white dark:bg-[#1e293b] rounded-xl shadow-2xl overflow-hidden flex flex-col md:flex-row border border-gray-200 dark:border-gray-700 min-h-[500px]">
              
              {/* CỘT TRÁI: THÔNG TIN */}
              <div className="w-full md:w-2/5 bg-[#1a1a1a] text-white p-8 flex flex-col justify-between relative">
                <div className="absolute top-0 right-0 w-40 h-40 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>

                <div className="relative z-10 space-y-6">
                  <div className="border border-cyan-500/30 bg-cyan-900/10 p-4 rounded text-center backdrop-blur-sm">
                    <h2 className="text-lg font-bold text-cyan-400 uppercase tracking-wider">THANH TOÁN SẢN PHẨM</h2>
                    <p className="text-[10px] text-gray-400 tracking-[0.3em] uppercase mt-1">Quét mã để thanh toán</p>
                  </div>

                  <div className="space-y-5 text-sm">
                    <div className="group">
                      <p className="text-gray-500 text-xs mb-1 uppercase font-bold">🏦 Ngân hàng</p>
                      <div className="flex items-center gap-3">
                        <img src={MY_BANK_INFO.logo} className="h-8 w-8 rounded-full bg-white p-0.5" alt="MB" />
                        <p className="font-bold text-xl text-white">MB Bank</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-gray-500 text-xs mb-1 uppercase font-bold flex items-center gap-2">
                        💳 Số tài khoản
                        <button onClick={() => copyToClipboard(MY_BANK_INFO.accountNo)} className="text-cyan-500 hover:text-white transition"><Copy size={14}/></button>
                      </p>
                      <p className="font-mono font-bold text-green-400 text-2xl tracking-wider">{MY_BANK_INFO.accountNo}</p>
                    </div>

                    <div>
                      <p className="text-gray-500 text-xs mb-1 uppercase font-bold">👤 Chủ tài khoản</p>
                      <p className="font-bold text-lg uppercase">{MY_BANK_INFO.accountName}</p>
                    </div>

                    <div className="border-t border-gray-700 pt-4">
                      <p className="text-gray-500 text-xs mb-1 uppercase font-bold">💰 Số tiền thanh toán</p>
                      <p className="font-bold text-3xl text-cyan-400">{invoiceData.amount?.toLocaleString()} <span className="text-sm text-gray-400">VNĐ</span></p>
                    </div>

                    <div>
                      <p className="text-gray-500 text-xs mb-2 uppercase font-bold flex items-center gap-2">
                        📝 Nội dung chuyển khoản (Bắt buộc)
                        <button onClick={() => copyToClipboard(invoiceData.content)} className="text-cyan-500 hover:text-white transition"><Copy size={14}/></button>
                      </p>
                      <div className="bg-yellow-900/20 text-yellow-400 border border-yellow-600/30 p-3 rounded font-mono font-bold text-center text-lg tracking-wide border-dashed break-all">
                        {invoiceData.content}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Trạng thái thanh toán */}
                <div className="pt-6 mt-4 border-t border-gray-800 flex items-center justify-center">
                  {invoiceStatus === 'PAID' ? (
                    <div className="flex items-center gap-2 text-green-400 font-bold animate-pulse text-lg bg-green-900/20 px-4 py-2 rounded-full border border-green-500/30 w-full justify-center">
                      <CheckCircle2 size={24} /> THANH TOÁN THÀNH CÔNG
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-orange-400 text-xs font-bold bg-orange-900/10 px-4 py-2 rounded-full border border-orange-500/20 w-full justify-center">
                      <Loader2 size={16} className="animate-spin" /> Đang chờ thanh toán...
                    </div>
                  )}
                </div>
              </div>

              {/* CỘT PHẢI: MÃ QR */}
              <div className="w-full md:w-3/5 bg-white p-8 flex flex-col items-center justify-center relative">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-black text-blue-900 mb-2 uppercase tracking-tight">Quét Mã QR</h3>
                  <div className="flex items-center justify-center gap-4 text-sm text-gray-500">
                    <span className="flex items-center gap-1"><Smartphone size={16}/> App Ngân hàng</span>
                    <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                    <span className="flex items-center gap-1"><Camera size={16}/> Camera hỗ trợ QR</span>
                  </div>
                </div>

                <div className="relative group p-4 bg-white rounded-xl shadow-lg border border-gray-100">
                  <img 
                    src={`https://img.vietqr.io/image/${MY_BANK_INFO.bankId}-${MY_BANK_INFO.accountNo}-compact.png?amount=${invoiceData.amount}&addInfo=${encodeURIComponent(invoiceData.content)}&accountName=${encodeURIComponent(MY_BANK_INFO.accountName)}`}
                    alt="QR Code"
                    className={`w-72 h-72 object-contain mix-blend-multiply ${invoiceStatus === 'PAID' ? 'opacity-50 blur-sm' : ''}`}
                  />
                  {invoiceStatus === 'PAID' && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="bg-green-500 text-white rounded-full p-4 shadow-lg scale-110">
                        <CheckCircle2 size={48} />
                      </div>
                    </div>
                  )}
                </div>

                {invoiceStatus === 'PAID' && (
                  <div className="mt-6 text-center">
                    <p className="text-green-600 font-bold text-lg mb-4">Thanh toán thành công!</p>
                    <button
                      onClick={() => router.push('/history')}
                      className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition"
                    >
                      Xem lịch sử mua hàng
                    </button>
                  </div>
                )}

                <div className="mt-8 flex items-center gap-6 opacity-70 grayscale hover:grayscale-0 transition duration-300">
                  <img src={MY_BANK_INFO.logo} className="h-8 object-contain" alt="MB"/>
                  <span className="text-gray-300 text-2xl font-light">|</span>
                  <div className="flex flex-col items-start leading-none">
                    <span className="text-blue-900 font-bold text-xl tracking-tighter">napas<span className="text-teal-500">247</span></span>
                  </div>
                </div>
              </div>
            </div>

            {/* Lưu ý */}
            <div className="mt-6 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
              <h4 className="font-bold text-yellow-800 dark:text-yellow-200 mb-2">⚠️ Lưu ý quan trọng:</h4>
              <ul className="text-sm text-yellow-700 dark:text-yellow-300 space-y-1">
                <li>• Vui lòng chuyển <strong>ĐÚNG SỐ TIỀN</strong> và <strong>NỘI DUNG</strong> như trên.</li>
                <li>• Hệ thống sẽ tự động xác nhận trong vòng 5-30 giây sau khi thanh toán.</li>
                <li>• Nếu gặp vấn đề, vui lòng liên hệ Zalo: <strong>0965268536</strong></li>
              </ul>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}























