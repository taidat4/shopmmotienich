"use client";
import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Sidebar from '../../../components/Sidebar';
import Header from '../../../components/Header';
import Footer from '../../../components/Footer';
import { products } from '../../../data/products';
import { ShoppingCart, Phone, MessageCircle, ChevronLeft, Minus, Plus, Check, X, AlertTriangle, Wallet, CheckCircle, Star, Send, Trash2, User } from 'lucide-react';
import { useChatContext } from '../../../contexts/ChatContext';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { openChatWithMessage } = useChatContext();
  const productId = parseInt(params.id as string);
  
  const product = products.find(p => p.id === productId);
  
  // Riêng ChatGPT (ID 9, 11): hiển thị "Cá nhân" và "Add Team"
  // Tất cả sản phẩm khác: chỉ hiển thị "1 THÁNG"
  const isChatGPT = productId === 9 || productId === 11;
  const [selectedDuration, setSelectedDuration] = useState(isChatGPT ? 'Cá nhân' : '1 THÁNG');
  const [selectedPlan, setSelectedPlan] = useState('CHÍNH CHỦ');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [isLoading, setIsLoading] = useState(false);
  
  // State cho popup không đủ tiền
  const [showInsufficientModal, setShowInsufficientModal] = useState(false);
  const [userBalance, setUserBalance] = useState(0);
  const [missingAmount, setMissingAmount] = useState(0);
  
  // State cho popup thanh toán thành công
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [purchaseInvoice, setPurchaseInvoice] = useState<any>(null);
  
  // State cho popup xác nhận thanh toán
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  
  // State cho popup hết hàng
  const [showOutOfStockModal, setShowOutOfStockModal] = useState(false);
  const [outOfStockMessage, setOutOfStockMessage] = useState('');

  // State cho bình luận
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [totalComments, setTotalComments] = useState(0);
  const [avgRating, setAvgRating] = useState(0);
  const [currentUsername, setCurrentUsername] = useState<string | null>(null);
  
  // State kiểm tra đăng nhập
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  
  // State cho số lượng hàng
  const [stock, setStock] = useState<number | null>(null);

  // Fetch số dư user và số lượng hàng khi component mount
  useEffect(() => {
    const fetchUserBalance = async () => {
      const username = localStorage.getItem('user');
      if (!username) {
        setIsLoggedIn(false);
        return;
      }
      
      setCurrentUsername(username);
      setIsLoggedIn(true);
      
      try {
        const response = await fetch(`/api/user/info?username=${username}`);
        const data = await response.json();
        if (data.success && data.user) {
          setUserBalance(data.user.balance || 0);
        }
      } catch (error) {
        console.error('Error fetching balance:', error);
      }
    };
    
    fetchUserBalance();
  }, []);

  // Fetch số lượng hàng từ Google Sheets - TỐI ƯU VỚI CACHE
  useEffect(() => {
    const fetchStock = async (forceRefresh = false) => {
      if (!productId) return;
      
      // Cache key
      const cacheKey = `stock_${productId}`;
      const cacheTime = 5000; // Cache 5 giây để tránh fetch quá nhiều
      
      // Kiểm tra cache (trừ khi force refresh)
      if (!forceRefresh) {
        const cached = sessionStorage.getItem(cacheKey);
        if (cached) {
          const { value, timestamp } = JSON.parse(cached);
          const now = Date.now();
          if (now - timestamp < cacheTime) {
            setStock(value);
            return; // Dùng cache, không fetch
          }
        }
      }
      
      try {
        const response = await fetch(`/api/inventory/stock?productId=${productId}&_t=${Date.now()}`);
        const data = await response.json();
        
        if (data.success) {
          const stockValue = data.stock || 0;
          setStock(stockValue);
          // Lưu cache
          sessionStorage.setItem(cacheKey, JSON.stringify({
            value: stockValue,
            timestamp: Date.now()
          }));
        } else {
          setStock(null);
        }
      } catch (error) {
        console.error('[Frontend] Error fetching stock:', error);
        setStock(null);
      }
    };
    
    // Fetch ngay lập tức
    fetchStock(true);
    
    // Refresh stock mỗi 10 giây (giảm từ 30s để cập nhật nhanh hơn)
    const interval = setInterval(() => fetchStock(false), 10000);
    return () => clearInterval(interval);
  }, [productId]);
  
  // Expose fetchStock function để có thể gọi từ bên ngoài
  const refreshStock = () => {
    const fetchStock = async () => {
      if (!productId) return;
      try {
        const response = await fetch(`/api/inventory/stock?productId=${productId}&_t=${Date.now()}`);
        const data = await response.json();
        if (data.success) {
          setStock(data.stock || 0);
          // Clear cache
          sessionStorage.removeItem(`stock_${productId}`);
        }
      } catch (error) {
        console.error('[Frontend] Error refreshing stock:', error);
      }
    };
    fetchStock();
  };

  // Kiểm tra đăng nhập trước khi thực hiện hành động
  const requireLogin = (action: () => void) => {
    if (!isLoggedIn) {
      setShowLoginModal(true);
      return;
    }
    action();
  };

  // Fetch bình luận
  useEffect(() => {
    const fetchComments = async () => {
      if (!productId) return;
      
      try {
        const response = await fetch(`/api/comments?productId=${productId}`);
        const data = await response.json();
        if (data.success) {
          setComments(data.comments || []);
          setTotalComments(data.totalComments || 0);
          setAvgRating(data.avgRating || 0);
        }
      } catch (error) {
        console.error('Error fetching comments:', error);
      }
    };
    
    fetchComments();
  }, [productId]);

  // Thêm bình luận
  const handleSubmitComment = async () => {
    if (!newComment.trim()) {
      alert('Vui lòng nhập nội dung bình luận!');
      return;
    }

    const username = localStorage.getItem('user');
    if (!username) {
      alert('Vui lòng đăng nhập để bình luận!');
      router.push('/login');
      return;
    }

    setIsSubmittingComment(true);
    try {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: productId,
          username: username,
          rating: newRating,
          content: newComment
        })
      });

      const data = await response.json();
      if (data.success) {
        setComments([data.comment, ...comments]);
        setNewComment('');
        setNewRating(5);
        setTotalComments(totalComments + 1);
        // Cập nhật rating trung bình
        const newAvg = (avgRating * totalComments + newRating) / (totalComments + 1);
        setAvgRating(Math.round(newAvg * 10) / 10);
      } else {
        alert(data.message || 'Có lỗi xảy ra!');
      }
    } catch (error) {
      console.error('Error submitting comment:', error);
      alert('Có lỗi xảy ra!');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  // Xóa bình luận
  const handleDeleteComment = async (commentId: string) => {
    if (!confirm('Bạn có chắc muốn xóa bình luận này?')) return;

    const username = localStorage.getItem('user');
    if (!username) return;

    try {
      const response = await fetch(`/api/comments?commentId=${commentId}&username=${username}`, {
        method: 'DELETE'
      });

      const data = await response.json();
      if (data.success) {
        setComments(comments.filter(c => c.id !== commentId));
        setTotalComments(totalComments - 1);
      } else {
        alert(data.message || 'Không thể xóa bình luận!');
      }
    } catch (error) {
      console.error('Error deleting comment:', error);
    }
  };

  // Format thời gian
  const formatCommentTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Vừa xong';
    if (diffMins < 60) return `${diffMins} phút trước`;
    if (diffHours < 24) return `${diffHours} giờ trước`;
    if (diffDays < 7) return `${diffDays} ngày trước`;
    
    return date.toLocaleDateString('vi-VN');
  };

  // Render sao đánh giá
  const renderStars = (rating: number, interactive: boolean = false, onRate?: (r: number) => void) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => interactive && onRate && onRate(star)}
            className={`${interactive ? 'cursor-pointer hover:scale-110 transition' : 'cursor-default'}`}
            disabled={!interactive}
          >
            <Star
              size={interactive ? 24 : 16}
              className={star <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
            />
          </button>
        ))}
      </div>
    );
  };

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Sản phẩm không tồn tại</h1>
          <button 
            onClick={() => router.push('/products')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Quay lại
          </button>
        </div>
      </div>
    );
  }

  // Các tùy chọn hiển thị
  // Riêng ChatGPT (ID 9, 11): hiển thị "Cá nhân" và "Add Team"
  // Tất cả sản phẩm khác: chỉ hiển thị "1 THÁNG"
  // (isChatGPT đã được định nghĩa ở trên)
  const durations = isChatGPT ? ['Cá nhân', 'Add Team'] : ['1 THÁNG'];
  
  // Tính giá - không có multiplier nữa, chỉ dùng giá gốc
  const getDurationMultiplier = (duration: string) => {
    // Không có giảm giá theo thời hạn nữa
    return 1;
  };

  const totalPrice = Math.round(product.price * getDurationMultiplier(selectedDuration)) * quantity;

  const handleBuyNow = async () => {
    // Lấy username từ localStorage
    const username = localStorage.getItem('user');
    if (!username) {
      alert('Vui lòng đăng nhập để mua hàng!');
      router.push('/login');
      return;
    }

    // Kiểm tra số dư
    if (userBalance < totalPrice) {
      // Không đủ tiền - hiện popup
      const missing = totalPrice - userBalance;
      setMissingAmount(missing);
      setShowInsufficientModal(true);
      return;
    }

    // Đủ tiền - hiện popup xác nhận thanh toán
    setShowConfirmModal(true);
  };
  
  // Xử lý xác nhận thanh toán
  const handleConfirmPayment = async () => {
    const username = localStorage.getItem('user');
    if (!username) return;
    
    setShowConfirmModal(false);
    await proceedToPayment(username);
  };

  const proceedToPayment = async (username: string) => {
    setIsLoading(true);
    try {
      // Gọi API mua hàng - trừ tiền từ số dư
      const response = await fetch('/api/buy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username,
          amount: totalPrice,
          productName: product.name,
          productId: product.id,
          duration: selectedDuration,
          plan: selectedPlan,
          quantity: quantity
        })
      });

      const data = await response.json();
      
      if (data.success) {
        // Cập nhật số dư mới
        setUserBalance(data.newBalance);
        // Lưu thông tin hóa đơn + accounts
        setPurchaseInvoice({
          ...data.invoice,
          accounts: data.accounts || []
        });
        // Cập nhật số lượng hàng sau khi mua thành công - FETCH LẠI TỪ API
        // Clear cache và fetch lại ngay lập tức
        sessionStorage.removeItem(`stock_${product.id}`);
        try {
          const stockResponse = await fetch(`/api/inventory/stock?productId=${product.id}&_t=${Date.now()}`);
          const stockData = await stockResponse.json();
          if (stockData.success) {
            setStock(stockData.stock || 0);
            // Update cache
            sessionStorage.setItem(`stock_${product.id}`, JSON.stringify({
              value: stockData.stock || 0,
              timestamp: Date.now()
            }));
          }
        } catch (error) {
          console.error('Error refreshing stock after purchase:', error);
          // Fallback: giảm stock local nếu fetch lỗi
          if (stock !== null) {
            setStock(Math.max(0, stock - quantity));
          }
        }
        // Hiện popup thành công
        setShowSuccessModal(true);
      } else {
        // Xử lý lỗi - TẤT CẢ LỖI ĐỀU HIỂN THỊ QUA POPUP, KHÔNG DÙNG ALERT
        const errorMessage = data.message || 'Có lỗi xảy ra khi thanh toán!';
        
        // Chuyển đổi lỗi kỹ thuật thành thông báo user-friendly
        let userMessage = errorMessage;
        
        // Lọc các lỗi kỹ thuật và chuyển thành thông báo hợp lý
        if (errorMessage.includes('Không tìm thấy sheet') || 
            errorMessage.includes('product ID') || 
            errorMessage.includes('Kho hàng web') ||
            errorMessage.includes('sheetMapping') ||
            errorMessage.includes('HUONG_DAN') ||
            errorMessage.includes('share email') ||
            errorMessage.includes('PERMISSION_DENIED') ||
            errorMessage.includes('Requested entity')) {
          userMessage = 'Sản phẩm hiện đang hết hàng. Vui lòng thử lại sau.';
        }
        
        // Hiển thị popup hết hàng cho các lỗi liên quan đến hàng
        if (userMessage.includes('hết hàng') || 
            userMessage.includes('không có hàng') || 
            userMessage.includes('Không đủ hàng') ||
            userMessage.includes('Sản phẩm hiện đang hết hàng')) {
          setOutOfStockMessage(userMessage);
          setShowOutOfStockModal(true);
        } else {
          // Các lỗi khác (số dư không đủ, v.v.) cũng hiển thị qua popup
          setOutOfStockMessage(userMessage);
          setShowOutOfStockModal(true);
        }
      }
    } catch (error) {
      console.error('Error processing payment:', error);
      alert('Có lỗi xảy ra!');
    } finally {
      setIsLoading(false);
    }
  };

  // Xử lý nạp số tiền còn thiếu
  const handleDepositMissing = () => {
    setShowInsufficientModal(false);
    router.push(`/deposit?amount=${missingAmount}`);
  };

  // Chuyển đến trang lịch sử mua hàng
  const goToHistory = () => {
    setShowSuccessModal(false);
    router.push('/history');
  };

  // Mô tả mặc định nếu sản phẩm không có
  const shortFeatures = [
    'GPT-5 với chức năng suy luận nâng cao',
    'Giới hạn tin nhắn và tải lên cao hơn',
    'Tạo hình ảnh mở rộng và nhanh hơn',
    'Bộ nhớ và ngữ cảnh mở rộng',
    'Mở rộng chế độ nghiên cứu chuyên sâu và tác nhân',
    'Dự án, nhiệm vụ, GPT tùy chỉnh',
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      <Sidebar />
      
      <div className="ml-64">
        <Header />
        
        <main className="p-6 max-w-7xl mx-auto">
          {/* Breadcrumb */}
          <button 
            onClick={() => router.push('/')}
            className="flex items-center gap-2 text-gray-600 hover:text-blue-600 mb-4"
          >
            <ChevronLeft size={20} />
            <span>Quay lại</span>
          </button>

          {/* Product Title */}
          <div className="flex items-center gap-2 mb-6">
            <div className="w-1 h-6 bg-orange-500 rounded"></div>
            <h1 className="text-xl font-bold text-gray-800">{product.name}</h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Image & Info */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
                  {/* Product Image */}
                  <div>
                    <div className="bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg p-8 flex items-center justify-center mb-4">
                      <img 
                        src={product.image} 
                        alt={product.name}
                        className="w-48 h-48 object-contain"
                      />
                    </div>
                    {/* Thumbnail */}
                    <div className="flex gap-2">
                      <div className="w-20 h-20 border-2 border-red-500 border-dashed rounded-lg overflow-hidden">
                        <img 
                          src={product.image} 
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Product Options */}
                  <div>
                    {/* Price */}
                    <div className="mb-4">
                      <span className="text-3xl font-bold text-red-500">{totalPrice.toLocaleString()}đ</span>
                      <div className="flex gap-4 text-sm mt-1">
                        <span className="text-gray-500">Giá thị trường: <span className="line-through">{product.oldPrice.toLocaleString()}đ</span></span>
                        <span className="text-green-600">Tiết kiệm: {(product.oldPrice - totalPrice).toLocaleString()}đ</span>
                      </div>
                    </div>

                    {/* Đã bán & Còn hàng */}
                    <div className="mb-4 flex gap-6">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-orange-500 text-lg">🔥</span>
                        <span className="text-gray-600">Đã bán:</span>
                        <span className="font-bold text-gray-800">{(product as any).sold?.toLocaleString() || 0}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-green-500 text-lg">📦</span>
                        <span className="text-gray-600">Còn lại:</span>
                        <span className="font-bold text-green-600">
                          {stock !== null ? stock.toLocaleString() : 'Đang tải...'}
                        </span>
                      </div>
                    </div>

                    {/* Hiển thị số dư hiện tại */}
                    <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
                      {isLoggedIn ? (
                        <>
                          <div className="flex items-center gap-2 text-blue-700">
                            <Wallet size={18} />
                            <span className="font-semibold">Số dư ví: {userBalance.toLocaleString()}đ</span>
                          </div>
                          {userBalance < totalPrice && (
                            <p className="text-red-500 text-sm mt-1">
                              Còn thiếu: {(totalPrice - userBalance).toLocaleString()}đ
                            </p>
                          )}
                          {userBalance >= totalPrice && (
                            <p className="text-green-600 text-sm mt-1">
                              ✓ Đủ số dư để thanh toán
                            </p>
                          )}
                        </>
                      ) : (
                        <div className="flex items-center gap-2 text-orange-600">
                          <User size={18} />
                          <span className="font-semibold">Đăng nhập để mua hàng</span>
                        </div>
                      )}
                    </div>

                    {/* Status */}
                    <div className="mb-4">
                      <span className="text-gray-600">Tình trạng: </span>
                      <span className="text-green-600 font-semibold">Còn hàng</span>
                    </div>

                    {/* Duration/Type */}
                    <div className="mb-4">
                      <label className="block text-gray-700 font-semibold mb-2">
                        {isChatGPT ? 'LOẠI:' : 'THỜI GIAN:'}
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {durations.map((duration) => (
                          <button
                            key={duration}
                            onClick={() => setSelectedDuration(duration)}
                            className={`px-4 py-2 border rounded-lg font-medium text-sm transition ${
                              selectedDuration === duration
                                ? 'border-orange-500 bg-orange-50 text-orange-600'
                                : 'border-gray-300 text-gray-600 hover:border-orange-300'
                            }`}
                          >
                            {duration}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Quantity */}
                    <div className="mb-6">
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                          className="w-10 h-10 border border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-100"
                        >
                          <Minus size={16} />
                        </button>
                        <input 
                          type="number" 
                          value={quantity}
                          onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                          className="w-16 h-10 border border-gray-300 rounded-lg text-center font-bold"
                        />
                        <button 
                          onClick={() => setQuantity(quantity + 1)}
                          className="w-10 h-10 border border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-100"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                    </div>

                    {/* Buy Button */}
                    <button
                      onClick={() => requireLogin(handleBuyNow)}
                      disabled={isLoading}
                      className={`w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center gap-2 transition shadow-lg ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                      {isLoading ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Đang xử lý...
                        </>
                      ) : (
                        <>
                          <ShoppingCart size={20} />
                          MUA NGAY
                        </>
                      )}
                    </button>

                    {/* Contact Box */}
                    <div className="mt-4 bg-orange-50 border border-orange-200 rounded-lg p-4">
                      <div className="text-center font-bold text-orange-600 mb-2">MUA HÀNG TRỰC TIẾP:</div>
                      <div className="text-sm text-gray-700">
                        <p><strong>Liên hệ Zalo/Fanpage:</strong></p>
                        <p>- Zalo: <span className="text-blue-600">0965268536</span></p>
                        <p>- Fanpage: <span className="text-blue-600">SHOP MMO TIỆN ÍCH</span></p>
                        <p className="text-orange-600 font-semibold mt-1">Bảo hành Fulltime</p>
                      </div>
                      <div className="mt-2 text-center">
                        <span className="text-gray-600">Gọi điện để được tư vấn: </span>
                        <span className="text-green-600 font-bold text-lg">0965.268.536</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tabs */}
                <div className="border-t border-gray-200">
                  <div className="flex">
                    <button
                      onClick={() => setActiveTab('description')}
                      className={`px-6 py-3 font-semibold border-b-2 transition ${
                        activeTab === 'description'
                          ? 'border-orange-500 text-orange-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      MÔ TẢ
                    </button>
                    <button
                      onClick={() => setActiveTab('reviews')}
                      className={`px-6 py-3 font-semibold border-b-2 transition flex items-center gap-2 ${
                        activeTab === 'reviews'
                          ? 'border-orange-500 text-orange-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      BÌNH LUẬN
                      {totalComments > 0 && (
                        <span className="bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full">
                          {totalComments}
                        </span>
                      )}
                    </button>
                  </div>
                  
                  <div className="p-6">
                    {activeTab === 'description' && (
                      <div className="prose max-w-none">
                        <h3 className="text-lg font-bold text-gray-800 mb-4">{product.name} là gì?</h3>
                        <p className="text-gray-600 text-sm leading-relaxed">
                          {product.name} là sản phẩm cao cấp được cung cấp bởi Shop MMO Tiện Ích. 
                          Đây là một công cụ hữu ích giúp bạn tăng hiệu quả công việc và học tập.
                          Sản phẩm được bảo hành fulltime và hỗ trợ 24/7.
                        </p>
                        {product.description && (
                          <div className="mt-4">
                            <h4 className="font-bold text-gray-700 mb-2">Tính năng:</h4>
                            <ul className="list-disc list-inside text-gray-600 text-sm space-y-1">
                              {product.description.split('|').map((item: string, idx: number) => (
                                <li key={idx}>{item.trim()}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                    {activeTab === 'reviews' && (
                      <div>
                        {/* Tổng quan đánh giá */}
                        <div className="flex items-center gap-6 mb-6 p-4 bg-orange-50 rounded-lg">
                          <div className="text-center">
                            <div className="text-4xl font-bold text-orange-500">{avgRating || 0}</div>
                            <div className="flex justify-center my-1">
                              {renderStars(Math.round(avgRating))}
                            </div>
                            <div className="text-sm text-gray-500">{totalComments} đánh giá</div>
                          </div>
                          <div className="h-16 w-px bg-gray-300"></div>
                          <div className="flex-1 text-sm text-gray-600">
                            <p>Khách hàng đã mua sản phẩm này đánh giá rất cao về chất lượng và dịch vụ hỗ trợ.</p>
                          </div>
                        </div>

                        {/* Form viết bình luận */}
                        <div className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50">
                          <h4 className="font-semibold text-gray-800 mb-3">Viết đánh giá của bạn</h4>
                          
                          {isLoggedIn ? (
                            <>
                              {/* Chọn số sao */}
                              <div className="flex items-center gap-3 mb-3">
                                <span className="text-sm text-gray-600">Đánh giá:</span>
                                {renderStars(newRating, true, setNewRating)}
                                <span className="text-sm text-gray-500">({newRating}/5 sao)</span>
                              </div>
                              
                              {/* Input bình luận */}
                              <div className="flex gap-2">
                                <textarea
                                  value={newComment}
                                  onChange={(e) => setNewComment(e.target.value)}
                                  placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm này..."
                                  className="flex-1 p-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                  rows={3}
                                />
                              </div>
                              
                              <div className="flex justify-end mt-3">
                                <button
                                  onClick={handleSubmitComment}
                                  disabled={isSubmittingComment || !newComment.trim()}
                                  className="px-6 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  {isSubmittingComment ? (
                                    <>
                                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                      Đang gửi...
                                    </>
                                  ) : (
                                    <>
                                      <Send size={16} />
                                      Gửi đánh giá
                                    </>
                                  )}
                                </button>
                              </div>
                            </>
                          ) : (
                            <div className="text-center py-4">
                              <p className="text-gray-500 mb-3">Vui lòng đăng nhập để viết đánh giá</p>
                              <button
                                onClick={() => setShowLoginModal(true)}
                                className="px-6 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition"
                              >
                                Đăng nhập ngay
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Danh sách bình luận */}
                        <div className="space-y-4">
                          {comments.length > 0 ? (
                            comments.map((comment) => (
                              <div key={comment.id} className="p-4 border border-gray-200 rounded-lg bg-white">
                                <div className="flex items-start gap-3">
                                  {/* Avatar */}
                                  <div className="flex-shrink-0">
                                    {comment.avatar ? (
                                      <img 
                                        src={comment.avatar} 
                                        alt={comment.fullName}
                                        className="w-10 h-10 rounded-full object-cover"
                                      />
                                    ) : (
                                      <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-red-500 rounded-full flex items-center justify-center text-white font-bold">
                                        {(comment.fullName || comment.username || 'U').charAt(0).toUpperCase()}
                                      </div>
                                    )}
                                  </div>
                                  
                                  {/* Content */}
                                  <div className="flex-1">
                                    <div className="flex items-center justify-between">
                                      <div>
                                        <span className="font-semibold text-gray-800">
                                          {comment.fullName || comment.username}
                                        </span>
                                        <span className="text-gray-400 text-sm ml-2">
                                          {formatCommentTime(comment.createdAt)}
                                        </span>
                                      </div>
                                      
                                      {/* Nút xóa (chỉ hiện cho admin hoặc chủ comment) */}
                                      {(currentUsername === comment.username || currentUsername === 'admin') && (
                                        <button
                                          onClick={() => handleDeleteComment(comment.id)}
                                          className="p-1 text-gray-400 hover:text-red-500 transition"
                                          title="Xóa bình luận"
                                        >
                                          <Trash2 size={16} />
                                        </button>
                                      )}
                                    </div>
                                    
                                    {/* Rating */}
                                    <div className="my-1">
                                      {renderStars(comment.rating)}
                                    </div>
                                    
                                    {/* Nội dung bình luận */}
                                    <p className="text-gray-600 mt-2">{comment.content}</p>
                                  </div>
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="text-center py-8 text-gray-500">
                              <User size={48} className="mx-auto mb-3 text-gray-300" />
                              <p>Chưa có bình luận nào.</p>
                              <p className="text-sm">Hãy là người đầu tiên đánh giá sản phẩm này!</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Support & Features */}
            <div className="space-y-6">
              {/* Support Box */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="text-center mb-4">
                  <div className="text-lg font-bold text-gray-800 uppercase">
                    SHOP MMO TIỆN ÍCH LUÔN SẴN SÀNG
                  </div>
                  <div className="text-lg font-bold text-orange-500 uppercase">
                    ĐỂ GIÚP ĐỠ BẠN
                  </div>
                </div>
                <div className="flex justify-center mb-4">
                  <img 
                    src="https://cdn-icons-png.flaticon.com/512/4712/4712109.png" 
                    alt="Support"
                    className="w-24 h-24"
                  />
                </div>
                <p className="text-center text-gray-600 text-sm mb-2">
                  Để được hỗ trợ tốt nhất. Hãy gọi
                </p>
                <div className="text-center text-2xl font-bold text-green-600 mb-4">
                   0965.268.536
                </div>
                <div className="text-center text-gray-500 text-sm mb-3">HOẶC</div>
                <div className="flex items-center gap-2 justify-center mb-2">
                  <MessageCircle size={16} className="text-blue-600" />
                  <span className="text-gray-600 text-sm">Chat hỗ trợ trực tuyến</span>
                </div>
                <button 
                  onClick={() => requireLogin(() => openChatWithMessage(`Chat với admin - Hỗ trợ sản phẩm: ${product?.name}`))}
                  className="w-full border-2 border-blue-500 text-blue-500 font-bold py-2 px-4 rounded-lg hover:bg-blue-50 transition"
                >
                  CHAT VỚI SHOP
                </button>
              </div>

              {/* Features Box */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-1 h-5 bg-orange-500 rounded"></div>
                  <h3 className="font-bold text-gray-800">Mô tả ngắn</h3>
                </div>
                <ul className="space-y-3">
                  {shortFeatures.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-gray-600">
                      <Check size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </main>
      </div>
      
      <div className="ml-64">
        <Footer />
      </div>

      {/* POPUP HẾT HÀNG */}
      {showOutOfStockModal && (
        <>
          <div 
            className="fixed inset-0 bg-black/60 z-50"
            onClick={() => setShowOutOfStockModal(false)}
          ></div>
          
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 relative">
              <button 
                onClick={() => setShowOutOfStockModal(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>

              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center">
                  <AlertTriangle size={32} className="text-orange-500" />
                </div>
              </div>

              <h3 className="text-xl font-bold text-gray-800 text-center mb-2">
                Hết hàng!
              </h3>

              <div className="text-center mb-6">
                <p className="text-gray-600 mb-2">
                  {outOfStockMessage || 'Sản phẩm hiện đang hết hàng. Vui lòng thử lại sau!'}
                </p>
                <p className="text-sm text-gray-500">
                  Vui lòng liên hệ với chúng tôi để được hỗ trợ.
                </p>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => setShowOutOfStockModal(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-xl text-gray-700 font-bold hover:bg-gray-50 transition"
                >
                  Đóng
                </button>
                <button 
                  onClick={() => {
                    setShowOutOfStockModal(false);
                    router.push('/');
                  }}
                  className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg transition"
                >
                  Về trang chủ
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* POPUP KHÔNG ĐỦ TIỀN */}
      {showInsufficientModal && (
        <>
          <div 
            className="fixed inset-0 bg-black/60 z-50"
            onClick={() => setShowInsufficientModal(false)}
          ></div>
          
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 relative">
              <button 
                onClick={() => setShowInsufficientModal(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>

              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                  <AlertTriangle size={32} className="text-red-500" />
                </div>
              </div>

              <h3 className="text-xl font-bold text-gray-800 text-center mb-2">
                Số dư không đủ!
              </h3>

              <div className="text-center mb-6">
                <p className="text-gray-600 mb-4">
                  Bạn cần nạp thêm tiền để mua sản phẩm này.
                </p>
                
                <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Giá sản phẩm:</span>
                    <span className="font-bold text-gray-800">{totalPrice.toLocaleString()}đ</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Số dư hiện tại:</span>
                    <span className="font-bold text-blue-600">{userBalance.toLocaleString()}đ</span>
                  </div>
                  <div className="border-t border-gray-200 pt-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Số tiền còn thiếu:</span>
                      <span className="font-bold text-red-500 text-lg">{missingAmount.toLocaleString()}đ</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => setShowInsufficientModal(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-xl text-gray-700 font-bold hover:bg-gray-50 transition"
                >
                  Đóng
                </button>
                <button 
                  onClick={handleDepositMissing}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white rounded-xl font-bold shadow-lg transition flex items-center justify-center gap-2"
                >
                  <Wallet size={18} />
                  Nạp tiền
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* POPUP XÁC NHẬN THANH TOÁN */}
      {showConfirmModal && (
        <>
          <div 
            className="fixed inset-0 bg-black/60 z-50"
            onClick={() => setShowConfirmModal(false)}
          ></div>
          
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 relative">
              <button 
                onClick={() => setShowConfirmModal(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>

              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                  <ShoppingCart size={32} className="text-blue-500" />
                </div>
              </div>

              <h3 className="text-xl font-bold text-gray-800 text-center mb-2">
                Xác nhận thanh toán
              </h3>

              <p className="text-gray-600 text-center mb-4">
                Bạn có chắc chắn muốn mua sản phẩm này?
              </p>

              <div className="bg-gray-50 rounded-lg p-4 space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Sản phẩm:</span>
                  <span className="font-bold text-gray-800">{product?.name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Thời hạn:</span>
                  <span className="font-bold text-gray-800">{selectedDuration}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Số lượng:</span>
                  <span className="font-bold text-gray-800">{quantity}</span>
                </div>
                <div className="border-t border-gray-200 pt-2">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Tổng tiền:</span>
                    <span className="font-bold text-orange-600 text-lg">{totalPrice.toLocaleString()}đ</span>
                  </div>
                </div>
                <div className="border-t border-gray-200 pt-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Số dư hiện tại:</span>
                    <span className="font-bold text-blue-600">{userBalance.toLocaleString()}đ</span>
                  </div>
                  <div className="flex justify-between text-sm mt-1">
                    <span className="text-gray-500">Số dư sau khi mua:</span>
                    <span className="font-bold text-green-600">{(userBalance - totalPrice).toLocaleString()}đ</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => setShowConfirmModal(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-xl text-gray-700 font-bold hover:bg-gray-50 transition"
                >
                  Đóng
                </button>
                <button 
                  onClick={handleConfirmPayment}
                  disabled={isLoading}
                  className="flex-1 px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold shadow-lg transition flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Đang xử lý...
                    </>
                  ) : (
                    <>
                      <CheckCircle size={18} />
                      Xác nhận thanh toán
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* POPUP YÊU CẦU ĐĂNG NHẬP */}
      {showLoginModal && (
        <>
          <div 
            className="fixed inset-0 bg-black/60 z-50"
            onClick={() => setShowLoginModal(false)}
          ></div>
          
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 relative">
              <button 
                onClick={() => setShowLoginModal(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>

              <div className="flex justify-center mb-4">
                <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center">
                  <User size={40} className="text-orange-500" />
                </div>
              </div>

              <h3 className="text-xl font-bold text-gray-800 text-center mb-2">
                Yêu cầu đăng nhập
              </h3>

              <p className="text-gray-600 text-center mb-6">
                Bạn cần đăng nhập hoặc đăng ký tài khoản để sử dụng tính năng này.
              </p>

              <div className="space-y-3">
                <button 
                  onClick={() => router.push('/login')}
                  className="w-full px-4 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold transition"
                >
                  Đăng nhập
                </button>
                <button 
                  onClick={() => router.push('/register')}
                  className="w-full px-4 py-3 border-2 border-orange-500 text-orange-500 hover:bg-orange-50 rounded-xl font-bold transition"
                >
                  Đăng ký tài khoản mới
                </button>
                <button 
                  onClick={() => setShowLoginModal(false)}
                  className="w-full px-4 py-3 text-gray-500 hover:text-gray-700 font-medium transition"
                >
                  Để sau
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* POPUP THANH TOÁN THÀNH CÔNG */}
      {showSuccessModal && purchaseInvoice && (
        <>
          <div 
            className="fixed inset-0 bg-black/60 z-50"
          ></div>
          
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 relative">
              <div className="flex justify-center mb-4">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle size={48} className="text-green-500" />
                </div>
              </div>

              <h3 className="text-2xl font-bold text-green-600 text-center mb-2">
                Thanh toán thành công!
              </h3>

              <p className="text-gray-600 text-center mb-6">
                Cảm ơn bạn đã mua hàng tại Shop MMO Tiện Ích
              </p>

              <div className="bg-gray-50 rounded-lg p-4 space-y-3 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Mã hóa đơn:</span>
                  <span className="font-bold text-gray-800">{purchaseInvoice.code}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Sản phẩm:</span>
                  <span className="font-bold text-gray-800">{purchaseInvoice.productName}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Thời hạn:</span>
                  <span className="font-bold text-gray-800">{purchaseInvoice.duration}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Số lượng:</span>
                  <span className="font-bold text-gray-800">{purchaseInvoice.quantity}</span>
                </div>
                <div className="border-t border-gray-200 pt-2">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Tổng tiền:</span>
                    <span className="font-bold text-green-600 text-lg">{(purchaseInvoice.amount || 0).toLocaleString()}đ</span>
                  </div>
                </div>
              </div>

              {/* HIỂN THỊ THÔNG TIN TÀI KHOẢN */}
              {purchaseInvoice.accounts && purchaseInvoice.accounts.length > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                  <h4 className="font-bold text-blue-800 mb-3 flex items-center gap-2">
                    🔐 Thông tin tài khoản ({purchaseInvoice.accounts.length})
                  </h4>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {purchaseInvoice.accounts.map((acc: any, idx: number) => {
                      // Xử lý cả string và object
                      let accountText = '';
                      if (typeof acc === 'string') {
                        accountText = acc;
                      } else if (acc && typeof acc === 'object') {
                        accountText = acc.product || (acc.email && acc.password ? `${acc.email}|${acc.password}` : acc.email || acc.password || JSON.stringify(acc));
                      } else {
                        accountText = String(acc || '');
                      }
                      
                      return (
                        <div 
                          key={idx} 
                          className="bg-white p-3 rounded border border-blue-100 font-mono text-sm break-all cursor-pointer hover:bg-blue-50 transition"
                          onClick={() => {
                            navigator.clipboard.writeText(accountText);
                            alert('Đã copy tài khoản!');
                          }}
                        >
                          <span className="text-blue-600 font-bold">#{idx + 1}:</span>{' '}
                          <span className="text-gray-800 select-all">
                            {accountText}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-xs text-blue-600 mt-2">
                    💡 Tip: Click vào tài khoản để copy
                  </p>
                </div>
              )}

              <div className="flex gap-3">
                <button 
                  onClick={() => router.push('/')}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-xl text-gray-700 font-bold hover:bg-gray-50 transition"
                >
                  Về trang chủ
                </button>
                <button 
                  onClick={goToHistory}
                  className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg transition"
                >
                  Xem đơn hàng
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
