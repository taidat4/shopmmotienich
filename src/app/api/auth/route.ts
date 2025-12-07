// src/app/api/auth/route.ts
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { getClientInfo } from '@/lib/activity-log';
import { addNotification } from '@/lib/notifications';

// Đường dẫn đến file users.json
const dataFilePath = path.join(process.cwd(), 'src/data/users.json');

// Hàm đọc dữ liệu từ file
const getUsers = () => {
  try {
    const fileData = fs.readFileSync(dataFilePath, 'utf8');
    return JSON.parse(fileData);
  } catch (error) {
    return [];
  }
};

// 1. XỬ LÝ ĐĂNG KÝ (Ghi user mới vào file)
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, username, password, email } = body;
    const users = getUsers();

    // --- LOGIC ĐĂNG KÝ ---
    if (action === 'register') {
      // Kiểm tra xem user đã tồn tại chưa
      if (users.find((u: any) => u.username === username)) {
        return NextResponse.json({ success: false, message: 'Tài khoản đã tồn tại!' });
      }

      // Kiểm tra email đã tồn tại chưa (nếu có)
      if (email && users.find((u: any) => u.email === email)) {
        return NextResponse.json({ success: false, message: 'Email đã được sử dụng!' });
      }

      // Thêm user mới vào danh sách
      const newUser = { 
        username, 
        password,
        email: email || '', 
        phone: '',
        fullName: '',
        balance: 0, // Khởi tạo số dư = 0
        totalDeposit: 0, // Tổng tiền đã nạp
        totalSpent: 0, // Tổng tiền đã sử dụng
        createdAt: new Date().toISOString(),
        lastLogin: null
      };
      users.push(newUser);

      // Ghi đè lại vào file users.json
      fs.writeFileSync(dataFilePath, JSON.stringify(users, null, 2));

      // Ghi log đăng ký
      try {
        const { ipAddress, userAgent } = getClientInfo(req);
        const activityLogsPath = path.join(process.cwd(), 'src/data/activity-logs.json');
        let logs = [];
        try {
          if (fs.existsSync(activityLogsPath)) {
            const fileData = fs.readFileSync(activityLogsPath, 'utf8');
            logs = JSON.parse(fileData);
          }
        } catch (e) {
          logs = [];
        }
        
        logs.push({
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          username,
          action: 'Thực hiện tạo tài khoản',
          timestamp: new Date().toISOString(),
          ipAddress,
          userAgent
        });
        
        const dir = path.dirname(activityLogsPath);
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }
        fs.writeFileSync(activityLogsPath, JSON.stringify(logs, null, 2));
      } catch (logError) {
        console.error('Error logging activity:', logError);
      }

      // Thêm thông báo chào mừng
      try {
        addNotification(username, 'success', 'Chào mừng!', 'Chào mừng bạn đến với Shop MMO Tiện Ích!');
      } catch (e) {
        console.error('Error adding notification:', e);
      }

      return NextResponse.json({ success: true, message: 'Đăng ký thành công!' });
    }

    // --- LOGIC ĐĂNG NHẬP ---
    if (action === 'login') {
      const user = users.find((u: any) => u.username === username && u.password === password);
      
      if (user) {
        // Kiểm tra xem user có bật 2FA không
        if (user.is2FAEnabled && user.secretKey) {
          // Yêu cầu nhập mã OTP
          return NextResponse.json({ 
            success: true, 
            requires2FA: true,
            message: 'Vui lòng nhập mã xác minh từ Google Authenticator' 
          });
        }

        // Đảm bảo user có các trường cần thiết (cho user cũ)
        let updated = false;
        if (user.balance === undefined || user.balance === null) {
          user.balance = 0;
          updated = true;
        }
        if (user.totalDeposit === undefined || user.totalDeposit === null) {
          user.totalDeposit = 0;
          updated = true;
        }
        if (user.totalSpent === undefined || user.totalSpent === null) {
          user.totalSpent = 0;
          updated = true;
        }
        // Cập nhật lastLogin
        user.lastLogin = new Date().toISOString();
        updated = true;
        
        if (updated) {
          fs.writeFileSync(dataFilePath, JSON.stringify(users, null, 2));
        }

        // Ghi log đăng nhập
        try {
          const { ipAddress, userAgent } = getClientInfo(req);
          const activityLogsPath = path.join(process.cwd(), 'src/data/activity-logs.json');
          let logs = [];
          try {
            if (fs.existsSync(activityLogsPath)) {
              const fileData = fs.readFileSync(activityLogsPath, 'utf8');
              logs = JSON.parse(fileData);
            }
          } catch (e) {
            logs = [];
          }
          
          logs.push({
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            username,
            action: 'Đăng nhập thành công vào hệ thống',
            timestamp: new Date().toISOString(),
            ipAddress,
            userAgent
          });
          
          const dir = path.dirname(activityLogsPath);
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
          }
          fs.writeFileSync(activityLogsPath, JSON.stringify(logs, null, 2));
        } catch (logError) {
          console.error('Error logging activity:', logError);
        }

        // Thêm thông báo đăng nhập
        try {
          addNotification(username, 'info', 'Đăng nhập', 'Bạn vừa đăng nhập vào hệ thống');
        } catch (e) {
          console.error('Error adding notification:', e);
        }

        return NextResponse.json({ success: true, message: 'Đăng nhập thành công!', user });
      } else {
        return NextResponse.json({ success: false, message: 'Sai tài khoản hoặc mật khẩu!' });
      }
    }

    return NextResponse.json({ success: false, message: 'Hành động không hợp lệ' });

  } catch (error) {
    return NextResponse.json({ success: false, message: 'Lỗi server' });
  }
}