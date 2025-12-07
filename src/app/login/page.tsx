// src/app/login/page.tsx
"use client";
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Shield } from 'lucide-react';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [requires2FA, setRequires2FA] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleLogin = async () => {
    setError('');
    setLoading(true);

    // Kiểm tra tài khoản admin đặc biệt
    if (username === 'admin' && password === 'admin') {
      localStorage.setItem('user', 'admin');
      sessionStorage.setItem('user', 'admin');
      router.push('/admin/chat');
      return;
    }

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', username, password }),
      });
      const data = await res.json();

      if (data.success) {
        // Nếu user có bật 2FA, yêu cầu nhập mã OTP
        if (data.requires2FA) {
          setRequires2FA(true);
          setLoading(false);
        } else {
          // Đăng nhập thành công (không có 2FA)
          localStorage.setItem('user', username);
          sessionStorage.setItem('user', username);
          alert('Đăng nhập thành công!');
          router.push('/');
        }
      } else {
        setError(data.message);
        setLoading(false);
      }
    } catch (error) {
      setError('Có lỗi xảy ra khi đăng nhập');
      setLoading(false);
    }
  };

  const handleVerify2FA = async () => {
    if (!otpCode || otpCode.length !== 6) {
      setError('Vui lòng nhập mã xác minh 6 số');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/verify-2fa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, otpCode }),
      });
      const data = await res.json();

      if (data.success) {
        localStorage.setItem('user', username);
        sessionStorage.setItem('user', username);
        alert('Đăng nhập thành công!');
        router.push('/');
      } else {
        setError(data.message || 'Mã xác minh không đúng');
        setLoading(false);
      }
    } catch (error) {
      setError('Có lỗi xảy ra khi xác minh');
      setLoading(false);
    }
  };

  const handleBack = () => {
    setRequires2FA(false);
    setOtpCode('');
    setError('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#6c5ce7] p-4">
      <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-6">
           <h1 className="text-3xl font-black italic text-blue-600 mb-2">SHOP <span className="text-black">MMO Tiện Ích</span></h1>
           <h2 className="text-2xl font-bold text-gray-700">Đăng Nhập</h2>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-600 text-sm">
            {error}
          </div>
        )}

        {/* Form */}
        {!requires2FA ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Tên đăng nhập</label>
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                className="w-full p-3 bg-blue-50 border border-blue-100 rounded focus:outline-none focus:border-blue-500 transition"
                disabled={loading}
              />
            </div>
            
            <div>
              <div className="flex justify-between items-center mb-1">
                 <label className="block text-sm font-medium text-gray-600">Mật khẩu</label>
                 <a href="#" className="text-xs text-blue-500 hover:underline">Quên mật khẩu</a>
              </div>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                className="w-full p-3 bg-blue-50 border border-blue-100 rounded focus:outline-none focus:border-blue-500 transition"
                disabled={loading}
              />
            </div>

            <button 
              onClick={handleLogin}
              disabled={loading}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 rounded transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Đang xử lý...' : 'Đăng Nhập'}
            </button>

            <p className="text-center text-sm text-gray-600 mt-4">
              Bạn không có tài khoản? <Link href="/register" className="text-blue-500 hover:underline">Đăng ký</Link>
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-2 mb-4 p-3 bg-blue-50 rounded">
              <Shield className="text-blue-600" size={20} />
              <p className="text-sm font-medium text-blue-800">Tài khoản của bạn đã bật 2FA</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Mã xác minh từ Google Authenticator
              </label>
              <input 
                type="text" 
                value={otpCode}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                  setOtpCode(value);
                  setError('');
                }}
                onKeyPress={(e) => e.key === 'Enter' && handleVerify2FA()}
                className="w-full p-3 bg-blue-50 border border-blue-100 rounded focus:outline-none focus:border-blue-500 transition text-center text-2xl tracking-widest font-mono"
                placeholder="000000"
                maxLength={6}
                disabled={loading}
                autoFocus
              />
              <p className="text-xs text-gray-500 mt-1 text-center">
                Nhập mã 6 số từ ứng dụng Google Authenticator
              </p>
            </div>

            <div className="flex gap-2">
              <button 
                onClick={handleBack}
                disabled={loading}
                className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 rounded transition duration-200 disabled:opacity-50"
              >
                Quay lại
              </button>
              <button 
                onClick={handleVerify2FA}
                disabled={loading || otpCode.length !== 6}
                className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 rounded transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Đang xác minh...' : 'Xác minh'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}