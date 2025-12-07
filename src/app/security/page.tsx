"use client";
import Sidebar from '../../components/Sidebar';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import { useState, useEffect } from 'react';
import { Save, X, Shield, Eye, EyeOff } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/hooks/useTranslation';

export default function SecurityPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);
  const [secretKey, setSecretKey] = useState('');
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showSecret, setShowSecret] = useState(false);

  useEffect(() => {
    fetchSecuritySettings();
  }, []);

  const fetchSecuritySettings = async () => {
    try {
      const username = localStorage.getItem('user');
      if (!username) {
        router.push('/login');
        return;
      }

      const response = await fetch(`/api/security?username=${username}`);
      const data = await response.json();
      
      if (data.success) {
        setIs2FAEnabled(data.is2FAEnabled || false);
        if (data.secretKey) {
          setSecretKey(data.secretKey);
          // Generate QR code URL
          const qrUrl = await generateQRCode(data.secretKey, username);
          setQrCodeUrl(qrUrl);
        }
      }
    } catch (error) {
      console.error('Error fetching security settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateQRCode = async (secret: string, username: string) => {
    // Tạo QR code URL cho Google Authenticator
    const issuer = 'Shop MMO Tiện Ích';
    const accountName = username;
    const otpAuthUrl = `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(accountName)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}`;
    
    // Sử dụng API để tạo QR code
    const qrCodeApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(otpAuthUrl)}`;
    return qrCodeApiUrl;
  };

  const handleEnable2FA = async () => {
    setLoading(true);
    try {
      const username = localStorage.getItem('user');
      if (!username) {
        router.push('/login');
        return;
      }

      // Tạo secret key mới
      const response = await fetch('/api/security/generate-secret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username }),
      });

      const data = await response.json();
      if (data.success) {
        setSecretKey(data.secretKey);
        const qrUrl = await generateQRCode(data.secretKey, username);
        setQrCodeUrl(qrUrl);
        setSuccess('Vui lòng quét QR code và nhập mã xác minh để kích hoạt 2FA');
      } else {
        setError(data.message || 'Có lỗi xảy ra khi tạo secret key');
      }
    } catch (error) {
      console.error('Error enabling 2FA:', error);
      setError('Có lỗi xảy ra khi kích hoạt 2FA');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (is2FAEnabled && !verificationCode) {
      setError('Vui lòng nhập mã xác minh');
      return;
    }

    setSaving(true);

    try {
      const username = localStorage.getItem('user');
      if (!username) {
        router.push('/login');
        return;
      }

      const response = await fetch('/api/security', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          is2FAEnabled,
          secretKey: is2FAEnabled ? secretKey : null,
          verificationCode: is2FAEnabled ? verificationCode : null,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Lưu thay đổi thành công!');
        setVerificationCode('');
        if (is2FAEnabled) {
          setIs2FAEnabled(true);
        } else {
          setSecretKey('');
          setQrCodeUrl('');
        }
        setTimeout(() => {
          setSuccess(null);
        }, 3000);
      } else {
        setError(data.message || 'Có lỗi xảy ra khi lưu thay đổi');
      }
    } catch (error) {
      console.error('Error saving security settings:', error);
      setError('Có lỗi xảy ra khi lưu thay đổi');
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    router.push('/');
  };

  const handleToggle2FA = (enabled: boolean) => {
    setIs2FAEnabled(enabled);
    setError(null);
    setSuccess(null);
    setVerificationCode('');
    
    if (enabled && !secretKey) {
      handleEnable2FA();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F0F2F5] dark:bg-[#0f172a] flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Đang tải...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F0F2F5] dark:bg-[#0f172a] transition-colors duration-300">
      <Sidebar />
      <div className="ml-64 transition-all duration-300 dark:bg-[#0f172a]">
        <Header />
        <main className="p-6 max-w-5xl mx-auto dark:bg-[#0f172a]">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-200 mb-6">
            Two-Factor Authentication
          </h1>

          <div className="bg-white dark:bg-[#1e293b] rounded-lg shadow-sm dark:shadow-gray-900/50 p-8 border border-gray-100 dark:border-gray-700">
            {error && (
              <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
              </div>
            )}

            {success && (
              <div className="mb-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                <p className="text-green-600 dark:text-green-400 text-sm">{success}</p>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-6">
              {/* Bật/Tắt Google 2FA */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Bật/Tắt Google 2FA
                </label>
                <div className="relative">
                  <select
                    value={is2FAEnabled ? 'enabled' : 'disabled'}
                    onChange={(e) => handleToggle2FA(e.target.value === 'enabled')}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white appearance-none pr-10"
                  >
                    <option value="disabled">Tắt</option>
                    <option value="enabled">Bật</option>
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
                {is2FAEnabled && (
                  <p className="mt-2 text-sm text-amber-600 dark:text-amber-400">
                    Vui lòng lưu thông tin phía dưới trước khi Bật chức năng này
                  </p>
                )}
              </div>

              {/* Secret Key */}
              {is2FAEnabled && secretKey && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Secret Key
                  </label>
                  <div className="relative">
                    <input
                      type={showSecret ? 'text' : 'password'}
                      value={secretKey}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-mono pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecret(!showSecret)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      {showSecret ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Lưu secret key này ở nơi an toàn. Bạn sẽ cần nó để khôi phục 2FA nếu mất thiết bị.
                  </p>
                </div>
              )}

              {/* QR CODE */}
              {is2FAEnabled && qrCodeUrl && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    QR CODE
                  </label>
                  <div className="flex flex-col items-start gap-4">
                    <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                      <img 
                        src={qrCodeUrl} 
                        alt="QR Code for Google Authenticator" 
                        className="w-48 h-48"
                      />
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Xác minh OTP: Thực hiện xác minh bằng Ứng dụng Google Authenticator
                    </p>
                  </div>
                </div>
              )}

              {/* Mã Xác Minh */}
              {is2FAEnabled && secretKey && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Mã Xác Minh
                  </label>
                  <input
                    type="text"
                    value={verificationCode}
                    onChange={(e) => {
                      setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                      setError(null);
                    }}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white text-center text-2xl tracking-widest font-mono"
                    placeholder="Nhập mã xác minh để lưu thay đổi"
                    maxLength={6}
                  />
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Nhập mã 6 số từ ứng dụng Google Authenticator
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Save size={18} />
                  {saving ? 'Đang lưu...' : 'Lưu Thay Đổi'}
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition flex items-center justify-center gap-2"
                >
                  <X size={18} />
                  Đóng
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>
      <div className="ml-64">
        <Footer />
      </div>
    </div>
  );
}



