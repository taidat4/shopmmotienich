"use client";
import Sidebar from '../../components/Sidebar';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import { products } from '../../data/products';
import { Tag } from 'lucide-react';
import { useState } from 'react';

export default function ProductsPage() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  
  // Lấy tất cả categories unique
  const categories = ['Tất cả', ...Array.from(new Set(products.map(p => p.category)))];
  
  // Filter products theo category
  const filteredProducts = selectedCategory && selectedCategory !== 'Tất cả'
    ? products.filter(p => p.category === selectedCategory)
    : products;

  return (
    <div className="min-h-screen bg-[#F0F2F5] dark:bg-[#0f172a] transition-colors duration-300">
      <Sidebar />
      
      <div className="ml-64 transition-all duration-300 dark:bg-[#0f172a]">
        <Header />
        
        <main className="p-6 max-w-[95%] mx-auto dark:bg-[#0f172a]">
          {/* Page Title */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-200 mb-2">
              Sản Phẩm
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Tất cả sản phẩm của chúng tôi
            </p>
          </div>

          {/* Category Filters */}
          <div className="bg-white dark:bg-[#1e293b] rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 mb-6">
            <div className="flex flex-wrap gap-3">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category === 'Tất cả' ? null : category)}
                  className={`px-4 py-2 rounded-lg font-semibold text-sm transition-colors ${
                    (selectedCategory === null && category === 'Tất cả') || selectedCategory === category
                      ? 'bg-orange-500 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Products Grid - Rộng hơn với nhiều cột hơn */}
          <div className="bg-white dark:bg-[#1e293b] rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            
            {filteredProducts.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400">Không tìm thấy sản phẩm nào</p>
              </div>
            )}
          </div>
        </main>
      </div>
      
      {/* Footer */}
      <div className="ml-64">
        <Footer />
      </div>
    </div>
  );
}

// Component Thẻ sản phẩm (giống trang chủ)
function ProductCard({ product }: { product: any }) {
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
              📦 Còn: <span className="font-bold text-green-600 dark:text-green-400">{product.stock || 0}</span>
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
