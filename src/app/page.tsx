// src/app/page.tsx
"use client";
import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { products } from '../data/products';
import { Tag } from 'lucide-react';

export default function Home() {
  // Tách sản phẩm thành 2 nhóm giống ảnh
  const hotProducts = products.filter(p => p.isHot); // Nhóm "Bán Chạy"
  const normalProducts = products.filter(p => !p.isHot); // Nhóm "Sản Phẩm Hot" bên dưới

  return (
    <div className="min-h-screen bg-[#F0F2F5] dark:bg-[#0f172a] transition-colors duration-300"> {/* Màu nền xám nhạt chuẩn */}
      <Sidebar />
      
      <div className="ml-64 transition-all duration-300 dark:bg-[#0f172a]">
        <Header />
        
        <main className="p-6 max-w-7xl mx-auto dark:bg-[#0f172a]">
          {/* 1. Box Thông báo */}
          <div className="bg-white dark:bg-[#1e293b] border border-blue-100 dark:border-gray-700 p-6 mb-8 rounded-lg shadow-sm dark:shadow-gray-900/50 transition-colors duration-300">
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2 text-green-600 dark:text-green-400 font-bold">
                <span className="w-1.5 h-1.5 bg-green-600 dark:bg-green-400 rounded-full"></span>
                Bảo hành lỗi 1 đổi 1
              </li>
              <li className="flex items-center gap-2 text-red-600 dark:text-red-400 font-bold">
                <span className="w-1.5 h-1.5 bg-red-600 dark:bg-red-400 rounded-full"></span>
                Hệ thống hoàn toàn tự động 24/7
              </li>
              <li className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                <span className="w-1.5 h-1.5 bg-blue-600 dark:bg-blue-400 rounded-full"></span>
                Liên hệ admin nhanh nhất: <a href="https://t.me/datshopmmo_04" target="_blank" rel="noopener noreferrer" className="underline hover:text-blue-800 dark:hover:text-blue-300 transition">Telegram</a>
              </li>
            </ul>
          </div>

          {/* 2. SECTION: TÀI KHOẢN BÁN CHẠY (Top) */}
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-red-600 dark:text-red-400 uppercase inline-block border-b-2 border-red-100 dark:border-red-900 pb-2 transition-colors duration-300">
              Tài khoản bán chạy
            </h2>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 mb-10">
            {hotProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* 3. SECTION: SẢN PHẨM HOT (Red Bar) */}
          <div className="mb-4">
             <div className="bg-[#FF4500] dark:bg-orange-700 text-white p-3 rounded-t-lg flex justify-between items-center shadow-md transition-colors duration-300">
                <div className="flex items-center gap-2 font-bold uppercase text-sm">
                   <Tag size={18} /> Sản Phẩm Hot
                </div>
                <div className="flex gap-4 text-xs font-semibold">
                   <span className="cursor-pointer hover:underline">Thiết Kế</span>
                   <span className="cursor-pointer hover:underline">Giải Trí</span>
                   <span className="cursor-pointer hover:underline">Học Tập</span>
                   <span className="cursor-pointer hover:underline">Lưu Trữ</span>
                   <span className="cursor-pointer hover:underline">AI</span>
                </div>
             </div>
             <div className="bg-white dark:bg-[#1e293b] p-4 rounded-b-lg shadow-sm border border-t-0 dark:border-gray-700 transition-colors duration-300">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                   {normalProducts.map((product) => (
                      <ProductCard key={product.id} product={product} />
                   ))}
                </div>
             </div>
          </div>

          {/* 4. Nút Xem Thêm */}
          <div className="text-center mt-8 mb-8">
            <a 
              href="/products"
              className="inline-block bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-lg transition-colors duration-300 shadow-lg"
            >
              Xem Thêm
            </a>
          </div>

        </main>
      </div>
      
      {/* Footer - Outside main content area to span full width */}
      <div className="ml-64">
        <Footer />
      </div>
    </div>
  );
}

// Component Thẻ sản phẩm con (Giống hệt ảnh)
function ProductCard({ product }: { product: any }) {
  const [stock, setStock] = useState<number | null>(null);

  // Fetch stock từ API - TỐI ƯU VỚI CACHE
  useEffect(() => {
    const fetchStock = async (forceRefresh = false) => {
      // Cache key
      const cacheKey = `stock_${product.id}`;
      const cacheTime = 5000; // Cache 5 giây
      
      // Kiểm tra cache (trừ khi force refresh)
      if (!forceRefresh) {
        const cached = sessionStorage.getItem(cacheKey);
        if (cached) {
          const { value, timestamp } = JSON.parse(cached);
          const now = Date.now();
          if (now - timestamp < cacheTime) {
            setStock(value);
            return; // Dùng cache
          }
        }
      }
      
      try {
        const response = await fetch(`/api/inventory/stock?productId=${product.id}&_t=${Date.now()}`);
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
        console.error('Error fetching stock:', error);
        setStock(null);
      }
    };
    
    // Fetch ngay lập tức
    fetchStock(true);
    
    // Refresh stock mỗi 10 giây (giảm từ 30s)
    const interval = setInterval(() => fetchStock(false), 10000);
    return () => clearInterval(interval);
  }, [product.id]);

  return (
    <a 
      href={`/products/${product.id}`}
      target="_blank"
      rel="noopener noreferrer"
      className="h-full bg-white dark:bg-[#1e293b] rounded-xl shadow-sm dark:shadow-gray-900/50 border border-gray-100 dark:border-gray-700 hover:shadow-lg dark:hover:shadow-gray-900/70 transition duration-300 overflow-hidden relative group flex flex-col cursor-pointer"
    >
       {/* Badge Giảm giá & BH */}
       <div className="absolute top-0 left-0 z-10 flex flex-col items-start gap-1 p-2">
          <span className="bg-[#FF8C00] text-white text-[10px] font-bold px-2 py-0.5 rounded-sm flex items-center gap-1 shadow-sm">
             <span className="w-1 h-1 bg-white rounded-full"></span> {product.tag}
          </span>
          <span className="bg-[#DC143C] text-white text-[10px] font-bold px-2 py-0.5 rounded-sm shadow-sm">
             Giảm {product.discount}
          </span>
       </div>

       {/* Logo Image Area */}
       <div className="h-40 flex items-center justify-center p-6 bg-gray-50/50 dark:bg-gray-700/50 group-hover:bg-white dark:group-hover:bg-gray-700 transition flex-shrink-0">
          <img 
            src={product.image} 
            alt={product.name} 
            className="h-20 w-20 object-contain drop-shadow-sm transform group-hover:scale-110 transition duration-300" 
          />
       </div>

       {/* Info Area */}
       <div className="px-4 pb-4 text-center flex flex-col flex-grow">
          <h3 className="font-bold text-gray-800 dark:text-gray-200 text-sm h-10 line-clamp-2 flex items-center justify-center mb-2">
             {product.name}
          </h3>
          {product.description && (
            <div className="text-xs text-gray-600 dark:text-gray-400 mb-2 text-left h-16 overflow-hidden">
              {product.description.split('|').slice(0, 3).map((item: string, idx: number) => (
                <div key={idx} className="flex items-start gap-1 mb-1">
                  <span className="text-blue-500">•</span>
                  <span className="line-clamp-1">{item.trim()}</span>
                </div>
              ))}
            </div>
          )}
          {!product.description && <div className="h-16"></div>}
          
          {/* Spacer để đẩy giá và button xuống cuối */}
          <div className="flex-grow"></div>
          
          {/* Đã bán & Hiện có */}
          <div className="flex justify-between items-center text-xs text-gray-500 dark:text-gray-400 mb-2 px-1">
            <span className="flex items-center gap-1">
              <span className="text-orange-500">🔥</span> Đã bán: <span className="font-bold text-gray-700 dark:text-gray-300">{product.sold?.toLocaleString() || 0}</span>
            </span>
            <span className="flex items-center gap-1">
              📦 Còn: <span className="font-bold text-green-600 dark:text-green-400">
                {stock !== null ? stock.toLocaleString() : (product.stock || 0).toLocaleString()}
              </span>
            </span>
          </div>

          <div className="border-t border-dashed border-gray-200 dark:border-gray-600 my-2"></div>
          <div className="flex flex-col items-center mb-3">
             <span className="text-[#DC143C] dark:text-red-400 font-extrabold text-lg">
                {product.price.toLocaleString()} đ
             </span>
             <span className="text-gray-400 dark:text-gray-500 text-xs line-through">
                {product.oldPrice.toLocaleString()} đ
             </span>
          </div>
          <div className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition text-sm text-center">
            Mua sản phẩm
          </div>
       </div>
    </a>
  )
}