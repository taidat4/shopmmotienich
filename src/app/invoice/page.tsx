"use client";
import Sidebar from '../../components/Sidebar';
import Header from '../../components/Header';
import { Search, ChevronUp, ChevronDown, Eye, X, Wallet, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function InvoicePage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);

  // Lấy danh sách invoices từ API - CHỈ LẤY DEPOSIT VÀ WITHDRAWAL
  useEffect(() => {
    const fetchData = async () => {
      try {
        const username = localStorage.getItem('user') || 'taidat1';
        
        const invoiceRes = await fetch(`/api/invoice/list?username=${username}`);
        const invoiceData = await invoiceRes.json();
        if (invoiceData.success) {
          // Chỉ lọc lấy DEPOSIT và WITHDRAWAL
          const filteredInvoices = (invoiceData.invoices || []).filter(
            (inv: any) => inv.type === 'DEPOSIT' || inv.type === 'WITHDRAWAL'
          );
          setInvoices(filteredInvoices);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const filteredData = invoices.filter(item =>
    item.transactionCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.paymentMethod.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredData.length / entriesPerPage);
  const startIndex = (currentPage - 1) * entriesPerPage;
  const endIndex = startIndex + entriesPerPage;
  const currentData = filteredData.slice(startIndex, endIndex);

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const handleViewInvoice = (invoice: any) => {
    setSelectedInvoice(invoice);
    setShowModal(true);
  };

  const SortIcon = ({ column }: { column: string }) => {
    if (sortColumn !== column) {
      return (
        <div className="flex flex-col ml-1">
          <ChevronUp size={12} className="text-gray-400 -mb-1" />
          <ChevronDown size={12} className="text-gray-400" />
        </div>
      );
    }
    return sortDirection === 'asc' ? (
      <ChevronUp size={12} className="ml-1 text-blue-600 dark:text-blue-400" />
    ) : (
      <ChevronDown size={12} className="ml-1 text-blue-600 dark:text-blue-400" />
    );
  };

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      'Chờ thanh toán': 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300',
      'Đã thanh toán': 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300',
      'Đã hết hạn': 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300',
      'Đang xử lý': 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300',
      'Hoàn thành': 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300',
      'Từ chối': 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300',
    };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
        statusClasses[status as keyof typeof statusClasses] || 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300'
      }`}>
        {status}
      </span>
    );
  };

  const getTypeIcon = (type: string) => {
    if (type === 'DEPOSIT') {
      return <ArrowDownCircle size={18} className="text-green-500" />;
    }
    return <ArrowUpCircle size={18} className="text-red-500" />;
  };

  const getTypeName = (type: string) => {
    if (type === 'DEPOSIT') return 'Nạp tiền';
    if (type === 'WITHDRAWAL') return 'Rút tiền';
    return type;
  };

  return (
    <div className="min-h-screen bg-[#F0F2F5] dark:bg-[#0f172a] transition-colors duration-300">
      <Sidebar />
      
      <div className="ml-64 transition-all duration-300 dark:bg-[#0f172a]">
        <Header />
        
        <main className="p-6 max-w-7xl mx-auto dark:bg-[#0f172a]">
          {/* Warning Banner */}
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 dark:border-yellow-500 p-4 mb-6 rounded-r-lg">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400 dark:text-yellow-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  <strong className="font-medium">Lưu ý:</strong> Mỗi hoá đơn nạp tiền chỉ tồn tại trong 24 tiếng, vui lòng thanh toán kịp thời.
                </p>
              </div>
            </div>
          </div>

          {/* Page Title */}
          <div className="flex items-center gap-3 mb-6">
            <Wallet size={28} className="text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-200">
              Hoá đơn nạp/rút tiền
            </h1>
          </div>

          {/* Table Controls */}
          <div className="bg-white dark:bg-[#1e293b] rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 mb-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-700 dark:text-gray-300">Show</label>
                <select
                  value={entriesPerPage}
                  onChange={(e) => {
                    setEntriesPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="border border-gray-300 dark:border-gray-600 rounded px-2 py-1 text-sm bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
                <span className="text-sm text-gray-700 dark:text-gray-300">entries</span>
              </div>
              
              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-700 dark:text-gray-300">Search:</label>
                <div className="relative">
                  <Search size={16} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="pl-8 pr-3 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 w-48"
                    placeholder="Tìm kiếm..."
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white dark:bg-[#1e293b] rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      #
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Loại
                    </th>
                    <th
                      className="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      onClick={() => handleSort('transactionCode')}
                    >
                      <div className="flex items-center">
                        Mã giao dịch
                        <SortIcon column="transactionCode" />
                      </div>
                    </th>
                    <th
                      className="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      onClick={() => handleSort('paymentMethod')}
                    >
                      <div className="flex items-center">
                        Phương thức
                        <SortIcon column="paymentMethod" />
                      </div>
                    </th>
                    <th
                      className="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      onClick={() => handleSort('payment')}
                    >
                      <div className="flex items-center">
                        Số tiền
                        <SortIcon column="payment" />
                      </div>
                    </th>
                    <th
                      className="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      onClick={() => handleSort('status')}
                    >
                      <div className="flex items-center">
                        Trạng thái
                        <SortIcon column="status" />
                      </div>
                    </th>
                    <th
                      className="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      onClick={() => handleSort('time')}
                    >
                      <div className="flex items-center">
                        Thời gian
                        <SortIcon column="time" />
                      </div>
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-[#1e293b] divide-y divide-gray-200 dark:divide-gray-700">
                  {loading ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                        Đang tải dữ liệu...
                      </td>
                    </tr>
                  ) : currentData.length > 0 ? (
                    currentData.map((item, index) => (
                      <tr key={item.id || item.code} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                          {startIndex + index + 1}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            {getTypeIcon(item.type)}
                            <span className={`text-sm font-medium ${item.type === 'DEPOSIT' ? 'text-green-600' : 'text-red-600'}`}>
                              {getTypeName(item.type)}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-700 dark:text-gray-300 font-mono">
                          {item.transactionCode}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                          {item.paymentMethod}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm font-semibold">
                          <span className={item.type === 'DEPOSIT' ? 'text-green-600' : 'text-red-600'}>
                            {item.type === 'DEPOSIT' ? '+' : '-'}{item.payment}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm">
                          {getStatusBadge(item.status)}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                          {item.time}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm">
                          <button 
                            onClick={() => handleViewInvoice(item)}
                            className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 flex items-center gap-1 transition-colors"
                          >
                            <Eye size={14} />
                            Xem
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                        Chưa có hóa đơn nạp/rút tiền nào
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <div className="text-sm text-gray-700 dark:text-gray-300">
                Showing {filteredData.length > 0 ? startIndex + 1 : 0} to {Math.min(endIndex, filteredData.length)} of {filteredData.length} entries
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                >
                  Previous
                </button>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages || totalPages === 0}
                  className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Modal xem chi tiết hóa đơn */}
      {showModal && selectedInvoice && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#1e293b] rounded-xl shadow-2xl max-w-lg w-full overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                {getTypeIcon(selectedInvoice.type)}
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                    Chi tiết {getTypeName(selectedInvoice.type).toLowerCase()}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 font-mono">
                    {selectedInvoice.transactionCode}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition"
              >
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            {/* Content */}
            <div className="p-4">
              <div className="space-y-4">
                <div className="flex justify-between items-center py-3 border-b border-gray-100 dark:border-gray-700">
                  <span className="text-gray-500 dark:text-gray-400">Số tiền</span>
                  <span className={`text-xl font-bold ${selectedInvoice.type === 'DEPOSIT' ? 'text-green-600' : 'text-red-600'}`}>
                    {selectedInvoice.type === 'DEPOSIT' ? '+' : '-'}{selectedInvoice.payment}
                  </span>
                </div>
                
                <div className="flex justify-between items-center py-3 border-b border-gray-100 dark:border-gray-700">
                  <span className="text-gray-500 dark:text-gray-400">Trạng thái</span>
                  {getStatusBadge(selectedInvoice.status)}
                </div>
                
                <div className="flex justify-between items-center py-3 border-b border-gray-100 dark:border-gray-700">
                  <span className="text-gray-500 dark:text-gray-400">Phương thức</span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">{selectedInvoice.paymentMethod}</span>
                </div>
                
                <div className="flex justify-between items-center py-3 border-b border-gray-100 dark:border-gray-700">
                  <span className="text-gray-500 dark:text-gray-400">Thời gian</span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">{selectedInvoice.time}</span>
                </div>

                {/* Thông tin chuyển khoản (cho deposit pending) */}
                {selectedInvoice.type === 'DEPOSIT' && selectedInvoice.statusRaw === 'PENDING' && (
                  <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-3">
                      Thông tin chuyển khoản
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Số tài khoản:</span>
                        <span className="font-mono font-medium text-gray-900 dark:text-gray-100">{selectedInvoice.accountNumber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Chủ tài khoản:</span>
                        <span className="font-medium text-gray-900 dark:text-gray-100">{selectedInvoice.accountName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Nội dung CK:</span>
                        <span className="font-mono font-medium text-blue-600 dark:text-blue-400">{selectedInvoice.content}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
              <button
                onClick={() => setShowModal(false)}
                className="w-full px-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition font-medium"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
