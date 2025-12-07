"use client";
import Sidebar from '../../components/Sidebar';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import { useState } from 'react';
import { useTranslation } from '@/hooks/useTranslation';
import Link from 'next/link';

interface Article {
  id: string;
  title: string;
  excerpt: string;
  image: string;
  category: 'guide' | 'tips' | 'mmo-tips';
  date: string;
  author: string;
}

const articles: Article[] = [
  {
    id: '1',
    title: 'Hướng dẫn tự học tiếng Anh với Google AI Studio',
    excerpt: 'Google AI Studio đang mở ra một chương mới cho người học tiếng Anh tại Việt Nam, mang đến một công cụ AI mạnh mẽ, linh hoạt và hoàn toàn miễn phí giữa vô vàn phương pháp tốn kém.',
    image: 'https://via.placeholder.com/400x250/4A90E2/FFFFFF?text=Google+AI+Studio',
    category: 'guide',
    date: '2025-11-29',
    author: 'David Nguyễn'
  },
  {
    id: '2',
    title: 'Làm MMO mà chưa dùng Capcut Pro và ChatGPT Plus thì đúng là tự làm khó mình',
    excerpt: 'Làm MMO năm 2025 mà vẫn dùng Capcut miễn phí hay ChatGPT thường là bạn đang tự làm khó mình. Hãy nâng cấp lên các công cụ chuyên nghiệp để tối ưu hiệu quả công việc.',
    image: 'https://via.placeholder.com/400x250/FF6B6B/FFFFFF?text=MMO+2025',
    category: 'mmo-tips',
    date: '2025-11-28',
    author: 'David Nguyễn'
  },
  {
    id: '3',
    title: '"Trong MMO, không mạnh là thua – không tự động hóa là biến mất." – Chia sẻ thực chiến từ Nam&David',
    excerpt: 'Tại sao người làm MMO năm 2025 bắt buộc phải dùng bot nhắn tin Zalo? Chia sẻ thực chiến từ Nam&David cho thấy làm thủ công không bao giờ thắng được hệ thống tự động.',
    image: 'https://via.placeholder.com/400x250/51CF66/FFFFFF?text=Bot+Zalo',
    category: 'mmo-tips',
    date: '2025-11-27',
    author: 'Nam & David'
  },
  {
    id: '4',
    title: 'Hướng dẫn đăng ký ChatGPT Go 1 năm miễn phí',
    excerpt: 'OpenAI vừa công bố chương trình đặc biệt cho người dùng tại Ấn Độ để nhận ChatGPT Go miễn phí 1 năm. Người dùng Việt Nam cũng có thể đăng ký bằng cách làm theo bài viết này.',
    image: 'https://via.placeholder.com/400x250/845EF7/FFFFFF?text=ChatGPT+Go',
    category: 'guide',
    date: '2025-11-26',
    author: 'David Nguyễn'
  },
  {
    id: '5',
    title: 'Miễn phí bản quyền Aiarty Image Enhancer V3.3, công cụ tăng cường chất lượng hình ảnh bằng AI',
    excerpt: 'Nếu bạn quan tâm đến chỉnh sửa ảnh bằng AI (giảm nhiễu, làm sắc nét, phóng to không mất chi tiết) thì đừng bỏ lỡ chương trình này. Aiarty đang tặng miễn phí bản quyền Aiarty Image Enhancer V3.3.',
    image: 'https://via.placeholder.com/400x250/FFD43B/000000?text=Aiarty',
    category: 'tips',
    date: '2025-11-25',
    author: 'David Nguyễn'
  }
];

export default function NewsPage() {
  const { t } = useTranslation();
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'guide' | 'tips' | 'mmo-tips'>('all');

  const categories = [
    { key: 'all' as const, label: 'TẤT CẢ' },
    { key: 'guide' as const, label: 'HƯỚNG DẪN' },
    { key: 'tips' as const, label: 'THỦ THUẬT HAY' },
    { key: 'mmo-tips' as const, label: 'THỦ THUẬT MMO' }
  ];

  const filteredArticles = selectedCategory === 'all'
    ? articles
    : articles.filter(a => a.category === selectedCategory);

  return (
    <div className="min-h-screen bg-[#F0F2F5] dark:bg-[#0f172a] transition-colors duration-300">
      <Sidebar />
      <div className="ml-64 transition-all duration-300 dark:bg-[#0f172a]">
        <Header />
        <main className="p-6 max-w-7xl mx-auto dark:bg-[#0f172a]">
          {/* Breadcrumb */}
          <div className="mb-4 text-sm text-gray-600 dark:text-gray-400">
            <Link href="/" className="hover:text-blue-600 dark:hover:text-blue-400">Trang chủ</Link>
            <span className="mx-2">/</span>
            <span>tin-tuc</span>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-3 mb-8">
            {categories.map(cat => (
              <button
                key={cat.key}
                onClick={() => setSelectedCategory(cat.key)}
                className={`px-4 py-2 rounded-md font-semibold text-sm transition ${
                  selectedCategory === cat.key
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-white dark:bg-[#1e293b] text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-600'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Articles List */}
          <div className="space-y-6">
            {filteredArticles.map((article) => (
              <Link
                key={article.id}
                href={`/news/${article.id}`}
                className="block bg-white dark:bg-[#1e293b] rounded-lg shadow-sm dark:shadow-gray-900/50 overflow-hidden border border-gray-100 dark:border-gray-700 hover:shadow-md dark:hover:shadow-gray-900/70 transition"
              >
                <div className="flex flex-col md:flex-row">
                  <div className="md:w-1/3">
                    <img
                      src={article.image}
                      alt={article.title}
                      className="w-full h-48 md:h-full object-cover"
                    />
                  </div>
                  <div className="md:w-2/3 p-6">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-2 py-1 text-xs font-semibold rounded bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
                        {categories.find(c => c.key === article.category)?.label || article.category}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {article.date} • {article.author}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2 hover:text-blue-600 dark:hover:text-blue-400 transition">
                      {article.title}
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                      {article.excerpt}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {filteredArticles.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-600 dark:text-gray-400">Không có bài viết nào trong danh mục này.</p>
            </div>
          )}
        </main>
      </div>
      <div className="ml-64">
        <Footer />
      </div>
    </div>
  );
}



