// src/app/register/page.tsx
"use client";
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const router = useRouter();

  const handleRegister = async () => {
    if (!username || !email || !password || !confirmPassword) {
      return alert("Vui lòng nhập đủ thông tin");
    }

    if (password !== confirmPassword) {
      return alert("Mật khẩu nhập lại không khớp");
    }

    if (!agreeTerms) {
      return alert("Vui lòng đồng ý với Chính sách và Điều khoản dịch vụ");
    }

    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'register', username, password, email }),
    });
    const data = await res.json();

    if (data.success) {
      alert('Đăng ký thành công! Hãy đăng nhập.');
      router.push('/login'); // Chuyển sang trang đăng nhập
    } else {
      alert(data.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#6c5ce7] p-4">
      <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-md border-l-4 border-t-4 border-purple-500">
        {/* Logo */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-black italic text-blue-600 mb-1">SHOP <span className="text-black">MMO Tiện Ích</span></h1>
        </div>

        {/* Title */}
        <h2 className="text-3xl font-bold text-blue-1000 mb-3 text-center">Đăng Ký</h2>

        {/* Form */}
        <div className="space-y-4">
          {/* Tên đăng nhập */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tên đăng nhập</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded focus:outline-none focus:border-blue-500 transition"
            />
          </div>

          {/* Địa chỉ Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Địa chỉ Email</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded focus:outline-none focus:border-blue-500 transition"
              placeholder="Vui lòng nhập địa chỉ Email"
            />
          </div>
          
          {/* Mật khẩu */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded focus:outline-none focus:border-blue-500 transition"
            />
          </div>

          {/* Nhập lại mật khẩu */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nhập lại mật khẩu</label>
            <input 
              type="password" 
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded focus:outline-none focus:border-blue-500 transition"
              placeholder="Vui lòng nhập lại mật khẩu"
            />
          </div>

          {/* Checkbox đồng ý */}
          <div className="flex items-start gap-2">
            <input 
              type="checkbox" 
              id="agreeTerms"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label htmlFor="agreeTerms" className="text-sm text-gray-700">
              Đồng ý với{' '}
              <Link href="/policy" className="text-blue-600 hover:underline">Chính sách</Link>
              {' '}và{' '}
              <Link href="/terms" className="text-blue-600 hover:underline">Điều khoản dịch vụ</Link>
            </label>
          </div>

          {/* Nút Đăng Ký */}
          <button 
            onClick={handleRegister}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded transition duration-200"
          >
            Đăng Ký
          </button>

          {/* Link đăng nhập */}
          <p className="text-center text-sm text-gray-600 mt-4">
            Bạn đã có tài khoản? <Link href="/login" className="text-blue-600 hover:underline">Đăng nhập</Link>
          </p>
        </div>
      </div>
    </div>
  );
}