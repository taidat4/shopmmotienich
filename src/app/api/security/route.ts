import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { verifyTOTP } from '@/lib/totp';

const usersFilePath = path.join(process.cwd(), 'src/data/users.json');

const getUsers = () => {
  try {
    const fileData = fs.readFileSync(usersFilePath, 'utf8');
    return JSON.parse(fileData);
  } catch (error) {
    return [];
  }
};

const saveUsers = (users: any[]) => {
  fs.writeFileSync(usersFilePath, JSON.stringify(users, null, 2));
};

// GET - Lấy cài đặt bảo mật
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const username = searchParams.get('username');

    if (!username) {
      return NextResponse.json({ 
        success: false, 
        message: 'Thiếu thông tin username' 
      }, { status: 400 });
    }

    const users = getUsers();
    const user = users.find((u: any) => u.username === username);

    if (!user) {
      return NextResponse.json({ 
        success: false, 
        message: 'User không tồn tại' 
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      is2FAEnabled: user.is2FAEnabled || false,
      secretKey: user.secretKey || null
    });

  } catch (error) {
    console.error('Error getting security settings:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Lỗi server' 
    }, { status: 500 });
  }
}

// POST - Cập nhật cài đặt bảo mật
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { username, is2FAEnabled, secretKey, verificationCode } = body;

    if (!username) {
      return NextResponse.json({ 
        success: false, 
        message: 'Thiếu thông tin username' 
      }, { status: 400 });
    }

    const users = getUsers();
    const userIndex = users.findIndex((u: any) => u.username === username);

    if (userIndex === -1) {
      return NextResponse.json({ 
        success: false, 
        message: 'User không tồn tại' 
      }, { status: 404 });
    }

    const user = users[userIndex];

    // Nếu bật 2FA, cần verify mã
    if (is2FAEnabled) {
      if (!secretKey) {
        return NextResponse.json({ 
          success: false, 
          message: 'Thiếu secret key' 
        }, { status: 400 });
      }

      if (!verificationCode || verificationCode.length !== 6) {
        return NextResponse.json({ 
          success: false, 
          message: 'Mã xác minh không hợp lệ' 
        }, { status: 400 });
      }

      // Normalize secret key
      const normalizedSecret = (secretKey || '').replace(/\s/g, '').toUpperCase().trim();
      
      if (!normalizedSecret) {
        return NextResponse.json({ 
          success: false, 
          message: 'Secret key không hợp lệ' 
        }, { status: 400 });
      }

      // Verify mã OTP với window tolerance = 2
      const isValid = verifyTOTP(verificationCode, normalizedSecret, 2);

      if (!isValid) {
        return NextResponse.json({ 
          success: false, 
          message: 'Mã xác minh không đúng. Vui lòng kiểm tra lại mã từ Google Authenticator.' 
        }, { status: 400 });
      }

      // Lưu cài đặt 2FA (normalize secret key trước khi lưu)
      users[userIndex].is2FAEnabled = true;
      users[userIndex].secretKey = normalizedSecret;
    } else {
      // Tắt 2FA
      users[userIndex].is2FAEnabled = false;
      // Không xóa secretKey để có thể khôi phục sau
    }

    saveUsers(users);

    return NextResponse.json({
      success: true,
      message: is2FAEnabled ? 'Kích hoạt 2FA thành công' : 'Tắt 2FA thành công'
    });

  } catch (error) {
    console.error('Error updating security settings:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Lỗi server' 
    }, { status: 500 });
  }
}

