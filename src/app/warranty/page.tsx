"use client";
import Sidebar from '../../components/Sidebar';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import { useState, useEffect } from 'react';
import { Search, X, Download, FileText, FileDown, QrCode, Printer } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';

interface WarrantyItem {
  id: string;
  product: string;
  status: 'active' | 'expired';
  daysRemaining: number;
  expirationDate: string;
  registrationDate: string;
  packageDuration: string;
  support: string;
}

export default function WarrantyPage() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [warranties, setWarranties] = useState<WarrantyItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc' | 'none'>('none');
  const [onlyExpired, setOnlyExpired] = useState(false);

  const handleSearch = async () => {
    if (!email) {
      alert('Vui lòng nhập email');
      return;
    }
    setLoading(true);
    // TODO: Gọi API để lấy dữ liệu bảo hành
    // Tạm thời dùng mock data
    setTimeout(() => {
      setWarranties([
        {
          id: '1',
          product: 'ChatGPT Plus',
          status: 'active',
          daysRemaining: 30,
          expirationDate: '2025-12-29',
          registrationDate: '2025-11-29',
          packageDuration: '1 tháng',
          support: 'Zalo: 0777002041'
        },
        {
          id: '2',
          product: 'Netflix Premium',
          status: 'expired',
          daysRemaining: 0,
          expirationDate: '2025-11-20',
          registrationDate: '2025-10-20',
          packageDuration: '1 tháng',
          support: 'Zalo: 0777002041'
        }
      ]);
      setLoading(false);
    }, 500);
  };

  const handleClear = () => {
    setEmail('');
    setWarranties([]);
  };

  const filteredWarranties = onlyExpired 
    ? warranties.filter(w => w.status === 'expired')
    : warranties;

  const sortedWarranties = [...filteredWarranties].sort((a, b) => {
    if (sortOrder === 'none') return 0;
    if (sortOrder === 'asc') {
      return a.daysRemaining - b.daysRemaining;
    }
    return b.daysRemaining - a.daysRemaining;
  });

  return (
    <div className="min-h-screen bg-[#F0F2F5] dark:bg-[#0f172a] transition-colors duration-300">
      <Sidebar />
      <div className="ml-64 transition-all duration-300 dark:bg-[#0f172a]">
        <Header />
        <main className="p-6 max-w-7xl mx-auto dark:bg-[#0f172a]">
          {/* Page Title */}
          <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-200 mb-2">
            Tra Cứu Bảo Hành Bằng Email
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Cảm ơn bạn đã luôn chọn Shop MMO Tiện Ích 😊
          </p>

          {/* Email Input Form */}
          <div className="bg-white dark:bg-[#1e293b] rounded-lg shadow-sm dark:shadow-gray-900/50 p-6 mb-6 border border-gray-100 dark:border-gray-700">
            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Nhập email của bạn
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="example@email.com"
                />
              </div>
              <button
                onClick={handleSearch}
                disabled={loading}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium transition disabled:opacity-50 flex items-center gap-2"
              >
                <Search size={18} />
                Tìm kiếm
              </button>
              <button
                onClick={handleClear}
                className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md font-medium transition flex items-center gap-2"
              >
                <X size={18} />
                Xóa
              </button>
            </div>
          </div>

          {/* Controls */}
          {warranties.length > 0 && (
            <div className="bg-white dark:bg-[#1e293b] rounded-lg shadow-sm dark:shadow-gray-900/50 p-4 mb-6 border border-gray-100 dark:border-gray-700">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Sắp xếp:</span>
                  <button
                    onClick={() => setSortOrder('none')}
                    className={`px-3 py-1 text-sm rounded ${sortOrder === 'none' ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}
                  >
                    Không sắp xếp
                  </button>
                  <button
                    onClick={() => setSortOrder('asc')}
                    className={`px-3 py-1 text-sm rounded ${sortOrder === 'asc' ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}
                  >
                    Tăng dần
                  </button>
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onlyExpired}
                    onChange={(e) => setOnlyExpired(e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">Chỉ hết bảo hành</span>
                </label>
                <div className="flex gap-2 ml-auto">
                  <button className="px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-sm flex items-center gap-1">
                    <Printer size={16} />
                    In
                  </button>
                  <button className="px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-sm flex items-center gap-1">
                    <FileDown size={16} />
                    Xuất CSV
                  </button>
                  <button className="px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-sm flex items-center gap-1">
                    <FileText size={16} />
                    Xuất PDF
                  </button>
                  <button className="px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-sm flex items-center gap-1">
                    <QrCode size={16} />
                    QR tra cứu
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Warranty Table */}
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-4 text-gray-600 dark:text-gray-400">Đang tải...</p>
            </div>
          ) : warranties.length > 0 ? (
            <div className="bg-white dark:bg-[#1e293b] rounded-lg shadow-sm dark:shadow-gray-900/50 overflow-hidden border border-gray-100 dark:border-gray-700">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-blue-50 dark:bg-gray-800">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">Sản Phẩm</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">Trạng Thái</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">Ngày Còn Lại</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">Ngày Hết Hạn</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">Ngày Đăng Kí</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">Thời Gian Gói</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">Hỗ trợ</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-[#1e293b] divide-y divide-gray-200 dark:divide-gray-700">
                    {sortedWarranties.map((warranty) => (
                      <tr key={warranty.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-200">
                          {warranty.product}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                            warranty.status === 'active' 
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                              : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                          }`}>
                            {warranty.status === 'active' ? 'Còn hạn' : 'Hết hạn'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                          {warranty.daysRemaining} ngày
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                          {warranty.expirationDate}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                          {warranty.registrationDate}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                          {warranty.packageDuration}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                          {warranty.support}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : email ? (
            <div className="bg-white dark:bg-[#1e293b] rounded-lg shadow-sm dark:shadow-gray-900/50 p-12 text-center border border-gray-100 dark:border-gray-700">
              <p className="text-gray-600 dark:text-gray-400">Không tìm thấy thông tin bảo hành cho email này.</p>
            </div>
          ) : null}
        </main>
      </div>
      <div className="ml-64">
        <Footer />
      </div>
    </div>
  );
}



