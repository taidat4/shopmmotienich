"use client";
import Sidebar from '../../components/Sidebar';
import Header from '../../components/Header';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { X, CheckCircle2, Clock, Copy, Loader2, Smartphone, Camera, AlertTriangle } from 'lucide-react';

export default function DepositPage() {
  const searchParams = useSearchParams();
  const presetAmount = searchParams.get('amount');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [invoiceData, setInvoiceData] = useState<any>(null);
  const [invoiceStatus, setInvoiceStatus] = useState<'PENDING' | 'PAID' | 'EXPIRED'>('PENDING');

  // Nếu có số tiền từ URL (từ popup thiếu tiền), tự động mở modal và điền số
  useEffect(() => {
    if (presetAmount) {
      setAmount(presetAmount);
      setIsModalOpen(true);
    }
  }, [presetAmount]);

  // CẬP NHẬT THÔNG TIN NGÂN HÀNG (QUAN TRỌNG)
  const MY_BANK_INFO = {
    bankId: "MB", // Dùng mã ngắn này cho VietQR để không bị lỗi ảnh
    bankName: "MB Bank", // Tên hiển thị
    accountNo: "0965268536", 
    accountName: "NGUYEN TAI THINH",
    logo: "https://cdn.haitrieu.com/wp-content/uploads/2022/02/Logo-MB-Bank-MBB.png" // Logo MB Bank Online
  };

  // Tính số tiền nhận được
  const amountToPay = amount ? parseInt(amount) : 0;
  const amountReceived = amountToPay; 

  // --- LOGIC CŨ CỦA BẠN: TẠO HÓA ĐƠN ---
  const handleCreateInvoice = async () => {
    if (!amount || parseInt(amount) < 1000) {
      alert('Số tiền tối thiểu là 1.000 VND');
      return;
    }

    const username = localStorage.getItem('user') || 'taidat1';

    try {
      // Gọi API cũ của bạn
      const response = await fetch('/api/invoice/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: parseInt(amount),
          paymentMethod: 'MB Bank',
          username: username,
          type: 'DEPOSIT' // Đánh dấu là nạp tiền
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        setInvoiceData(data.invoice);
        setInvoiceStatus('PENDING');
        setIsModalOpen(false);
        setAmount('');
      } else {
        alert(data.message || 'Có lỗi xảy ra');
      }
    } catch (error) {
      // Fallback Demo
      console.error('API Error, using mock data for demo');
      const mockInvoice = {
        code: `INV${Date.now()}`,
        amount: parseInt(amount),
        content: `NAPTIEN ${username} ${Math.floor(Math.random() * 1000)}`, 
        accountNumber: MY_BANK_INFO.accountNo,
        accountName: MY_BANK_INFO.accountName,
        status: 'PENDING'
      };
      setInvoiceData(mockInvoice);
      setInvoiceStatus('PENDING');
      setIsModalOpen(false);
    }
  };

  // --- LOGIC MỚI: TỰ ĐỘNG CHECK TIỀN QUA SEPAY ---
  useEffect(() => {
    if (!invoiceData || invoiceStatus === 'PAID') return;

    const checkStatus = async () => {
      try {
        // Gọi API check trạng thái hóa đơn
        const response = await fetch(`/api/invoice/status?code=${invoiceData.code}`);
        const data = await response.json();
        
        if (data.success && data.invoice && data.invoice.status === 'PAID') {
          setInvoiceStatus('PAID');
          alert(`Nạp tiền thành công ${invoiceData.amount.toLocaleString()}đ! Số dư đã được cập nhật.`);
        }
      } catch (error) {
        console.error('Error checking status:', error);
      }
    };

    checkStatus();
    const interval = setInterval(checkStatus, 5000); // Check mỗi 5s

    return () => clearInterval(interval);
  }, [invoiceData, invoiceStatus]);

  // Hàm copy tiện ích
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert(`Đã copy: ${text}`);
  };

  return (
    <div className="min-h-screen bg-[#F0F2F5] dark:bg-[#0f172a] transition-colors duration-300">
      <Sidebar />
      
      <div className="ml-64 transition-all duration-300">
        <Header />
        
        <main className="p-6 flex flex-col items-center min-h-[calc(100vh-80px)]">
          
          {/* Thông báo nếu đang nạp số tiền còn thiếu */}
          {presetAmount && !invoiceData && (
            <div className="w-full max-w-4xl mb-4">
              <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4 flex items-center gap-3">
                <AlertTriangle size={24} className="text-orange-500" />
                <div>
                  <p className="font-bold text-orange-700 dark:text-orange-300">Nạp số tiền còn thiếu</p>
                  <p className="text-sm text-orange-600 dark:text-orange-400">
                    Bạn cần nạp thêm <strong>{parseInt(presetAmount).toLocaleString()}đ</strong> để hoàn tất mua hàng.
                  </p>
                </div>
              </div>
            </div>
          )}
          
          {/* 1. GIAO DIỆN CHỌN NGÂN HÀNG (CHƯA TẠO ĐƠN) */}
          {!invoiceData && (
            <div className="w-full max-w-4xl space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="bg-white dark:bg-[#1e293b] rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                    <h3 className="font-bold text-lg mb-4 text-gray-800 dark:text-gray-200">Lưu ý nạp tiền:</h3>
                    <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                    <li className="flex items-start gap-2"><span className="text-red-500 font-bold">•</span> <span>Nạp tối thiểu 1.000 VND.</span></li>
                    <li className="flex items-start gap-2"><span className="text-red-500 font-bold">•</span> <span>Nhập đúng nội dung chuyển khoản để được cộng tiền tự động.</span></li>
                    <li className="flex items-start gap-2"><span className="text-red-500 font-bold">•</span> <span>Thời gian xử lý: 5s - 30s.</span></li>
                    </ul>
                </div>

                <div className="bg-white dark:bg-[#1e293b] rounded-lg shadow-sm border border-blue-200 dark:border-gray-700 p-8 text-center">
                    <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-6">Chọn phương thức nạp</h2>
                    <button
                    onClick={() => setIsModalOpen(true)}
                    className="group relative inline-flex items-center justify-center p-6 border-2 border-blue-100 dark:border-gray-600 rounded-xl hover:border-blue-500 dark:hover:border-blue-500 transition-all bg-white dark:bg-gray-800 shadow-sm hover:shadow-md min-w-[250px]"
                    >
                        <div className="flex items-center gap-4">
                            {/* LOGO MB BANK Ở ĐÂY */}
                            <img src={MY_BANK_INFO.logo} className="h-12 w-12 object-contain rounded-full shadow-sm" alt="MB Bank"/>
                            <div className="text-left">
                                <p className="font-bold text-blue-900 dark:text-blue-100 text-lg">MB Bank</p>
                                <p className="text-xs text-gray-500">Nạp tự động 24/7</p>
                            </div>
                        </div>
                        <div className="absolute top-2 right-2">
                            <span className="flex h-3 w-3">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                            </span>
                        </div>
                    </button>
                </div>
            </div>
          )}

          {/* 2. GIAO DIỆN HÓA ĐƠN (ĐEN/TRẮNG) */}
          {invoiceData && (
            <div className="w-full max-w-5xl animate-in zoom-in-95 duration-300">
                <button 
                    onClick={() => { setInvoiceData(null); setInvoiceStatus('PENDING'); }}
                    className="mb-4 text-sm text-gray-500 hover:text-blue-500 flex items-center gap-1"
                >
                    ← Tạo hóa đơn khác
                </button>

                <div className="bg-white dark:bg-[#1e293b] rounded-xl shadow-2xl overflow-hidden flex flex-col md:flex-row border border-gray-200 dark:border-gray-700 min-h-[500px]">
                    
                    {/* CỘT TRÁI: THÔNG TIN (MÀU TỐI) */}
                    <div className="w-full md:w-2/5 bg-[#1a1a1a] text-white p-8 flex flex-col justify-between relative">
                        <div className="absolute top-0 right-0 w-40 h-40 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>

                        <div className="relative z-10 space-y-6">
                            <div className="border border-cyan-500/30 bg-cyan-900/10 p-4 rounded text-center backdrop-blur-sm">
                                <h2 className="text-lg font-bold text-cyan-400 uppercase tracking-wider">SHOP MMO TIỆN ÍCH</h2>
                                <p className="text-[10px] text-gray-400 tracking-[0.3em] uppercase mt-1">Hóa đơn nạp tiền</p>
                            </div>

                            <div className="space-y-5 text-sm">
                                <div className="group">
                                    <p className="text-gray-500 text-xs mb-1 uppercase font-bold">🏦 Ngân hàng</p>
                                    <div className="flex items-center gap-3">
                                        {/* LOGO TRONG HÓA ĐƠN */}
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
                                    <p className="text-gray-500 text-xs mb-1 uppercase font-bold">💰 Số tiền nạp</p>
                                    <p className="font-bold text-3xl text-cyan-400">{invoiceData.amount.toLocaleString()} <span className="text-sm text-gray-400">VNĐ</span></p>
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
                                    <CheckCircle2 size={24} /> NẠP TIỀN THÀNH CÔNG
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 text-orange-400 text-xs font-bold bg-orange-900/10 px-4 py-2 rounded-full border border-orange-500/20 w-full justify-center">
                                    <Loader2 size={16} className="animate-spin" /> Đang chờ thanh toán...
                                </div>
                            )}
                        </div>
                    </div>

                    {/* CỘT PHẢI: MÃ QR (MÀU TRẮNG) */}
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
                             {/* QR CODE SỬA LỖI: DÙNG MY_BANK_INFO.bankId (MB) THAY VÌ bankName (MB Bank) */}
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

                        <div className="mt-8 flex items-center gap-6 opacity-70 grayscale hover:grayscale-0 transition duration-300">
                            {/* LOGO MB Ở CHÂN TRANG */}
                            <img src={MY_BANK_INFO.logo} className="h-8 object-contain" alt="MB"/>
                            <span className="text-gray-300 text-2xl font-light">|</span>
                            <div className="flex flex-col items-start leading-none">
                                <span className="text-blue-900 font-bold text-xl tracking-tighter">napas<span className="text-teal-500">247</span></span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
          )}
        </main>
      </div>

      {/* Modal nhập số tiền */}
      {isModalOpen && (
        <>
          <div className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-[#1e293b] rounded-2xl shadow-2xl w-full max-w-md p-6 relative animate-in fade-in zoom-in-95 duration-200">
              <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                <X size={20} />
              </button>

              <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-6 text-center">
                {presetAmount ? 'Nạp số tiền còn thiếu' : 'Nhập số tiền cần nạp'}
              </h3>

              {presetAmount && (
                <div className="mb-4 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-3 text-center">
                  <p className="text-sm text-orange-700 dark:text-orange-300">
                    Số tiền đề xuất: <strong>{parseInt(presetAmount).toLocaleString()}đ</strong>
                  </p>
                </div>
              )}

              <div className="mb-6">
                <div className="relative">
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0"
                    className="w-full p-4 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-3xl font-bold text-center"
                    autoFocus
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">VNĐ</span>
                </div>
                <div className="flex justify-center gap-2 mt-3">
                    {[50000, 100000, 200000, 500000].map(val => (
                        <button 
                            key={val}
                            onClick={() => setAmount(val.toString())}
                            className="text-xs bg-gray-100 dark:bg-gray-700 hover:bg-blue-50 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300 px-2 py-1 rounded border border-gray-200 dark:border-gray-600"
                        >
                            {val/1000}k
                        </button>
                    ))}
                </div>
              </div>

              <div className="flex gap-3">
                <button onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300 font-bold hover:bg-gray-50 dark:hover:bg-gray-700">
                  Hủy
                </button>
                <button onClick={handleCreateInvoice} disabled={!amount || parseInt(amount) < 1000} className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-xl font-bold shadow-lg shadow-blue-500/30 transition-all">
                  Tạo hóa đơn
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
