import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { verifyTOTP } from '@/lib/totp';
import { getClientInfo } from '@/lib/activity-log';

const dataFilePath = path.join(process.cwd(), 'src/data/users.json');

const getUsers = () => {
  try {
    const fileData = fs.readFileSync(dataFilePath, 'utf8');
    return JSON.parse(fileData);
  } catch (error) {
    return [];
  }
};

// POST - Verify 2FA và hoàn tất đăng nhập
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { username, password, otpCode } = body;

    if (!username || !password || !otpCode) {
      return NextResponse.json({ 
        success: false, 
        message: 'Thiếu thông tin cần thiết' 
      }, { status: 400 });
    }

    if (otpCode.length !== 6) {
      return NextResponse.json({ 
        success: false, 
        message: 'Mã xác minh phải có 6 số' 
      }, { status: 400 });
    }

    const users = getUsers();
    const user = users.find((u: any) => u.username === username && u.password === password);

    if (!user) {
      return NextResponse.json({ 
        success: false, 
        message: 'Sai tài khoản hoặc mật khẩu!' 
      }, { status: 401 });
    }

    // Kiểm tra xem user có bật 2FA không
    if (!user.is2FAEnabled || !user.secretKey) {
      return NextResponse.json({ 
        success: false, 
        message: 'Tài khoản chưa bật 2FA' 
      }, { status: 400 });
    }

    // Normalize secret key (remove spaces, uppercase)
    const normalizedSecret = (user.secretKey || '').replace(/\s/g, '').toUpperCase().trim();
    
    if (!normalizedSecret) {
      return NextResponse.json({ 
        success: false, 
        message: 'Secret key không hợp lệ' 
      }, { status: 400 });
    }

    // Verify mã OTP với window tolerance = 2 (kiểm tra 2 time steps trước và sau)
    const isValid = verifyTOTP(otpCode, normalizedSecret, 2);

    if (!isValid) {
      return NextResponse.json({ 
        success: false, 
        message: 'Mã xác minh không đúng. Vui lòng kiểm tra lại mã từ Google Authenticator.' 
      }, { status: 401 });
    }

    // Đảm bảo user có các trường cần thiết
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
        action: 'Đăng nhập thành công vào hệ thống (2FA)',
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

    return NextResponse.json({ 
      success: true, 
      message: 'Đăng nhập thành công!', 
      user: {
        username: user.username,
        balance: user.balance,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Error verifying 2FA:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Lỗi server' 
    }, { status: 500 });
  }
}


