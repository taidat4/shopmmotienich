"use client";
import Sidebar from '../../components/Sidebar';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import { useState, useEffect, useRef } from 'react';
import { Save, X, Mail, Phone, Shield, Facebook, Youtube, Heart, Camera, Upload } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    phone: '',
    email: '',
  });

  useEffect(() => {
    setMounted(true);
    
    const fetchUserProfile = async () => {
      try {
        // Chờ client-side mount xong mới check localStorage
        const username = localStorage.getItem('user');
        
        if (!username) {
          // Không có user -> redirect về login
          setLoading(false);
          router.push('/login');
          return;
        }

        const response = await fetch(`/api/user/profile?username=${encodeURIComponent(username)}`);
        const data = await response.json();
        
        if (data.success) {
          setUser(data.user);
          setFormData({
            fullName: data.user.fullName || '',
            username: data.user.username || '',
            phone: data.user.phone || '',
            email: data.user.email || '',
          });
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [router]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      if (data.success) {
        alert('Lưu thông tin thành công!');
        setUser({ ...user, ...formData });
      } else {
        alert(data.message || 'Có lỗi xảy ra khi lưu thông tin');
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      alert('Có lỗi xảy ra khi lưu thông tin');
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    router.push('/');
  };

  // Upload avatar
  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset input
    e.target.value = '';

    // Kiểm tra loại file
    if (!file.type.startsWith('image/')) {
      alert('Vui lòng chọn file ảnh!');
      return;
    }

    // Kiểm tra kích thước (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Ảnh quá lớn! Vui lòng chọn ảnh dưới 5MB.');
      return;
    }

    setUploadingAvatar(true);

    try {
      // Upload file
      const formData = new FormData();
      formData.append('file', file);

      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });

      const uploadData = await uploadResponse.json();

      if (!uploadData.success) {
        throw new Error(uploadData.error || 'Upload failed');
      }

      // Cập nhật avatar trong database
      const username = localStorage.getItem('user');
      const updateResponse = await fetch('/api/user/info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          avatar: uploadData.file.url
        })
      });

      const updateData = await updateResponse.json();

      if (updateData.success) {
        setUser({ ...user, avatar: uploadData.file.url });
        alert('Cập nhật avatar thành công!');
      } else {
        throw new Error(updateData.error || 'Update failed');
      }
    } catch (error) {
      console.error('Avatar upload error:', error);
      alert('Lỗi khi upload avatar!');
    } finally {
      setUploadingAvatar(false);
    }
  };

  // Chờ mount xong mới render
  if (!mounted || loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Đang tải...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Vui lòng đăng nhập để xem thông tin</p>
          <button 
            onClick={() => router.push('/login')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Đăng nhập
          </button>
        </div>
      </div>
    );
  }

  const totalDeposit = user.totalDeposit || 0;
  const totalSpent = user.totalSpent || 0;
  const currentBalance = user.balance || 0;

  return (
    <div className="min-h-screen bg-gray-100">
      <Sidebar />
      <div className="ml-64">
        <Header />
        <main className="p-6 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Panel - User Profile Card */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                {/* Avatar Section */}
                <div className="bg-white p-6 pt-8 pb-4">
                  <div className="flex flex-col items-center">
                    {/* Avatar with upload button */}
                    <div className="relative group">
                      <div className="w-24 h-24 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white text-4xl font-bold shadow-lg overflow-hidden">
                        {user.avatar ? (
                          <img 
                            src={user.avatar} 
                            alt="Avatar" 
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          user.username?.charAt(0).toUpperCase() || 'U'
                        )}
                      </div>
                      
                      {/* Upload overlay */}
                      <button
                        onClick={() => avatarInputRef.current?.click()}
                        disabled={uploadingAvatar}
                        className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
                      >
                        {uploadingAvatar ? (
                          <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <Camera size={24} className="text-white" />
                        )}
                      </button>
                      
                      {/* Hidden input */}
                      <input
                        type="file"
                        ref={avatarInputRef}
                        onChange={handleAvatarUpload}
                        accept="image/*"
                        className="hidden"
                      />
                    </div>
                    
                    <p className="text-xs text-gray-400 mt-2 mb-2">Click để đổi avatar</p>
                    
                    <h2 className="text-xl font-bold text-gray-800 mb-1">
                      @{user.username}
                    </h2>
                    <p className="text-2xl font-bold text-blue-600 mb-4">
                      {currentBalance.toLocaleString()}đ
                    </p>
                  </div>
                </div>

                {/* Info Section */}
                <div className="bg-white p-6 space-y-4 border-t">
                  {user.email && (
                    <div className="flex items-center gap-3 text-gray-700">
                      <Mail size={18} className="text-blue-600" />
                      <span className="text-sm">{user.email}</span>
                    </div>
                  )}
                  {user.phone && (
                    <div className="flex items-center gap-3 text-gray-700">
                      <Phone size={18} className="text-blue-600" />
                      <span className="text-sm">{user.phone}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-3 text-gray-700">
                    <Shield size={18} className="text-blue-600" />
                    <span className="text-sm">Đang tắt bảo mật</span>
                  </div>
                  
                  {/* Social Media Icons */}
                  <div className="flex gap-3 pt-4 border-t border-gray-200">
                    <a href="#" className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white hover:bg-blue-700 transition">
                      <Facebook size={16} />
                    </a>
                    <a href="#" className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center text-white hover:bg-red-700 transition">
                      <Youtube size={16} />
                    </a>
                    <a href="#" className="w-8 h-8 bg-pink-600 rounded-full flex items-center justify-center text-white hover:bg-pink-700 transition">
                      <Heart size={16} />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Panel - Form and Stats */}
            <div className="lg:col-span-2 space-y-6">
              {/* Financial Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-100">
                  <p className="text-2xl font-bold text-blue-600 mb-2">
                    {totalDeposit.toLocaleString()}đ
                  </p>
                  <p className="text-sm text-gray-600">Tổng tiền nạp</p>
                </div>
                <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-100">
                  <p className="text-2xl font-bold text-green-600 mb-2">
                    {totalSpent.toLocaleString()}đ
                  </p>
                  <p className="text-sm text-gray-600">Số Dư Sử Dụng</p>
                </div>
                <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-100">
                  <p className="text-2xl font-bold text-orange-600 mb-2">
                    {currentBalance.toLocaleString()}đ
                  </p>
                  <p className="text-sm text-gray-600">Số Dư Hiện Tại</p>
                </div>
              </div>

              {/* Personal Information Form */}
              <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-100">
                <h2 className="text-xl font-bold text-gray-800 mb-6">
                  Thông Tin Cá Nhân
                </h2>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Họ và Tên
                      </label>
                      <input
                        type="text"
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Nhập họ và tên"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tên đăng nhập
                      </label>
                      <input
                        type="text"
                        value={formData.username}
                        disabled
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Số điện thoại
                      </label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Nhập số điện thoại"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Địa chỉ Email <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Nhập địa chỉ email"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Thời gian đăng ký
                      </label>
                      <input
                        type="text"
                        value={user.createdAt ? new Date(user.createdAt).toLocaleString('vi-VN') : 'N/A'}
                        disabled
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Đăng nhập gần đây
                      </label>
                      <input
                        type="text"
                        value={user.lastLogin ? new Date(user.lastLogin).toLocaleString('vi-VN') : 'Chưa có'}
                        disabled
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed"
                      />
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 mt-6">
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <Save size={18} />
                    {saving ? 'Đang lưu...' : 'Lưu Thay Đổi'}
                  </button>
                  <button
                    onClick={handleClose}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition flex items-center justify-center gap-2"
                  >
                    <X size={18} />
                    Đóng
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
      <div className="ml-64">
        <Footer />
      </div>
    </div>
  );
}
