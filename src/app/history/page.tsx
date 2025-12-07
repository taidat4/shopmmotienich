"use client";
import Sidebar from '../../components/Sidebar';
import Header from '../../components/Header';
import { ArrowLeft, Search, ChevronUp, ChevronDown, Eye, Copy, Check, X, Download, ShoppingBag } from 'lucide-react';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface AccountInfo {
  email?: string;
  password?: string;
  product?: string; // Format từ Google Sheets: email|password hoặc thông tin tài khoản
}

interface Order {
  id: string;
  code: string;
  productName: string;
  productId: number;
  duration: string;
  plan: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  discount: number;
  refund: number;
  status: string;
  paidAt: string;
  createdAt: string;
  accounts: AccountInfo[];
}

export default function HistoryPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      const username = localStorage.getItem('user');
      if (!username) {
        router.push('/login');
        return;
      }

      try {
        const response = await fetch(`/api/orders?username=${encodeURIComponent(username)}`);
        const data = await response.json();
        if (data.success) {
          setOrders(data.orders);
        }
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [router]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('vi-VN');
  };

  const filteredData = orders.filter(item =>
    item.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.productName.toLowerCase().includes(searchTerm.toLowerCase())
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

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
    setShowModal(true);
  };

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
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
      <ChevronUp size={12} className="ml-1 text-blue-600" />
    ) : (
      <ChevronDown size={12} className="ml-1 text-blue-600" />
    );
  };

  return (
    <div className="min-h-screen bg-[#F0F2F5] dark:bg-[#0f172a] transition-colors duration-300">
      <Sidebar />
      
      <div className="ml-64 transition-all duration-300 dark:bg-[#0f172a]">
        <Header />
        
        <main className="p-6 max-w-7xl mx-auto dark:bg-[#0f172a]">
          {/* Message Box */}
          <div className="bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-700 p-4 mb-4 rounded-lg text-sm text-yellow-800 dark:text-yellow-200">
            📦 Bấm vào biểu tượng <Eye size={14} className="inline" /> để xem thông tin tài khoản. Bấm vào tên sản phẩm để xem chi tiết sản phẩm.
          </div>

          {/* Quay Lại Button */}
          <Link href="/">
            <button className="mb-4 flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md transition-colors duration-200">
              <ArrowLeft size={16} />
              Quay Lại
            </button>
          </Link>

          {/* Page Title */}
          <div className="flex items-center gap-3 mb-6">
            <ShoppingBag size={28} className="text-green-600" />
            <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-200">
              Lịch sử mua hàng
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
                  className="border border-gray-300 dark:border-gray-600 rounded px-2 py-1 text-sm bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300"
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
                    className="pl-8 pr-3 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                    <th
                      className="px-3 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
                      onClick={() => handleSort('code')}
                    >
                      <div className="flex items-center">
                        Mã đơn hàng
                        <SortIcon column="code" />
                      </div>
                    </th>
                    <th
                      className="px-3 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
                      onClick={() => handleSort('paidAt')}
                    >
                      <div className="flex items-center">
                        Ngày mua
                        <SortIcon column="paidAt" />
                      </div>
                    </th>
                    <th
                      className="px-3 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
                      onClick={() => handleSort('productName')}
                    >
                      <div className="flex items-center">
                        Mặt hàng
                        <SortIcon column="productName" />
                      </div>
                    </th>
                    <th
                      className="px-3 py-3 text-center text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
                      onClick={() => handleSort('quantity')}
                    >
                      <div className="flex items-center justify-center">
                        Số lượng
                        <SortIcon column="quantity" />
                      </div>
                    </th>
                    <th
                      className="px-3 py-3 text-right text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
                      onClick={() => handleSort('unitPrice')}
                    >
                      <div className="flex items-center justify-end">
                        Đơn giá
                        <SortIcon column="unitPrice" />
                      </div>
                    </th>
                    <th className="px-3 py-3 text-right text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Giảm
                    </th>
                    <th
                      className="px-3 py-3 text-right text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
                      onClick={() => handleSort('totalPrice')}
                    >
                      <div className="flex items-center justify-end">
                        Tổng tiền
                        <SortIcon column="totalPrice" />
                      </div>
                    </th>
                    <th className="px-3 py-3 text-right text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Hoàn tiền
                    </th>
                    <th className="px-3 py-3 text-center text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Trạng thái
                    </th>
                    <th className="px-3 py-3 text-center text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-[#1e293b] divide-y divide-gray-200 dark:divide-gray-700">
                  {loading ? (
                    <tr>
                      <td colSpan={11} className="px-4 py-8 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                          <span className="text-gray-500 dark:text-gray-400">Đang tải...</span>
                        </div>
                      </td>
                    </tr>
                  ) : currentData.length > 0 ? (
                    currentData.map((order, index) => (
                      <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300 font-mono">
                          {order.code}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                          {formatDate(order.paidAt)}
                        </td>
                        <td className="px-3 py-3 text-sm">
                          <Link 
                            href={`/products/${order.productId}`}
                            className="text-green-600 dark:text-green-400 hover:underline font-medium"
                          >
                            {order.productName}
                          </Link>
                          <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                            {order.plan} - {order.duration}
                          </div>
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap text-sm text-center text-gray-700 dark:text-gray-300">
                          {order.quantity}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap text-sm text-right text-gray-700 dark:text-gray-300">
                          {formatPrice(order.unitPrice)}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap text-sm text-right text-gray-500 dark:text-gray-400">
                          {order.discount > 0 ? `-${formatPrice(order.discount)}` : '-'}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap text-sm text-right font-semibold text-gray-900 dark:text-gray-100">
                          {formatPrice(order.totalPrice)}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap text-sm text-right text-gray-500 dark:text-gray-400">
                          {order.refund > 0 ? formatPrice(order.refund) : '0'}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap text-center">
                          <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                            {order.status}
                          </span>
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => handleViewOrder(order)}
                              className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition"
                              title="Xem chi tiết"
                            >
                              <Eye size={18} />
                            </button>
                            <button
                              onClick={() => {
                                if (order.accounts && order.accounts.length > 0) {
                                  const content = order.accounts
                                    .map(acc => acc.product || `${acc.email || ''}|${acc.password || ''}`)
                                    .join('\n');
                                  const blob = new Blob([content], { type: 'text/plain' });
                                  const url = URL.createObjectURL(blob);
                                  const a = document.createElement('a');
                                  a.href = url;
                                  a.download = `DonHang_${order.code}.txt`;
                                  a.click();
                                  URL.revokeObjectURL(url);
                                }
                              }}
                              className="p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/30 rounded-lg transition"
                              title="Tải xuống"
                            >
                              <Download size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={11} className="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                        Chưa có đơn hàng nào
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

      {/* Modal xem chi tiết đơn hàng */}
      {showModal && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#1e293b] rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                  Chi tiết đơn hàng
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {selectedOrder.code}
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition"
              >
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            {/* Content */}
            <div className="p-4 overflow-y-auto max-h-[60vh]">
              {/* Thông tin đơn hàng */}
              <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Sản phẩm:</span>
                    <p className="font-medium text-gray-900 dark:text-gray-100">{selectedOrder.productName}</p>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Ngày mua:</span>
                    <p className="font-medium text-gray-900 dark:text-gray-100">{formatDate(selectedOrder.paidAt)}</p>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Gói:</span>
                    <p className="font-medium text-gray-900 dark:text-gray-100">{selectedOrder.plan} - {selectedOrder.duration}</p>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Tổng tiền:</span>
                    <p className="font-medium text-green-600 dark:text-green-400">{formatPrice(selectedOrder.totalPrice)}đ</p>
                  </div>
                </div>
              </div>

              {/* Danh sách đơn hàng */}
              <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">
                Thông tin đơn hàng ({selectedOrder.accounts?.length || 0})
              </h4>
              
              {selectedOrder.accounts && selectedOrder.accounts.length > 0 ? (
                <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-100 dark:bg-gray-800">
                      <tr>
                        <th className="px-3 py-2 text-left text-gray-600 dark:text-gray-400 w-12">Báo lỗi</th>
                        <th className="px-3 py-2 text-left text-gray-600 dark:text-gray-400">Thông tin đơn hàng</th>
                        <th className="px-3 py-2 text-right text-gray-600 dark:text-gray-400 w-20">Postback</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {selectedOrder.accounts.map((account, index) => {
                        const productInfo = account.product || `${account.email || ''}|${account.password || ''}`;
                        
                        return (
                          <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                            <td className="px-3 py-3">
                              <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                            </td>
                            <td className="px-3 py-3">
                              <div className="text-gray-900 dark:text-gray-100 font-mono text-xs break-all">
                                {productInfo}
                              </div>
                            </td>
                            <td className="px-3 py-3 text-right">
                              <button
                                onClick={() => handleCopy(productInfo, index)}
                                className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition"
                                title="Copy"
                              >
                                {copiedIndex === index ? (
                                  <Check size={16} className="text-green-500" />
                                ) : (
                                  <Copy size={16} className="text-gray-500" />
                                )}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  Không có thông tin đơn hàng
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
              <div className="flex gap-3 justify-end">
                {selectedOrder.accounts && selectedOrder.accounts.length > 0 && (
                  <>
                    <button
                      onClick={() => {
                        const allAccounts = selectedOrder.accounts
                          .map(acc => acc.product || `${acc.email || ''}|${acc.password || ''}`)
                          .join('\n');
                        navigator.clipboard.writeText(allAccounts);
                        alert('Đã copy tất cả thông tin đơn hàng!');
                      }}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition flex items-center gap-2"
                    >
                      <Copy size={16} />
                      Copy tất cả
                    </button>
                    <button
                      onClick={() => {
                        const content = selectedOrder.accounts
                          .map(acc => acc.product || `${acc.email || ''}|${acc.password || ''}`)
                          .join('\n');
                        const blob = new Blob([content], { type: 'text/plain' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `DonHang_${selectedOrder.code}.txt`;
                        a.click();
                        URL.revokeObjectURL(url);
                      }}
                      className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition flex items-center gap-2"
                    >
                      <Download size={16} />
                      Tải xuống
                    </button>
                  </>
                )}
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
