import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { generateSecret } from '@/lib/totp';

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

// POST - Tạo secret key mới cho user
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { username } = body;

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

    // Tạo secret key mới (mỗi user có secret key riêng)
    // Secret key phải là base32 string, độ dài 16-32 ký tự
    const secretKey = generateSecret(16);
    
    // Normalize secret key (uppercase, no spaces)
    const normalizedSecret = secretKey.toUpperCase().trim();
    
    // Lưu secret key vào user (chưa bật 2FA, chỉ lưu để hiển thị QR code)
    users[userIndex].secretKey = normalizedSecret;
    // Chưa bật 2FA, chỉ khi verify thành công mới bật
    users[userIndex].is2FAEnabled = false;

    saveUsers(users);

    return NextResponse.json({
      success: true,
      secretKey: normalizedSecret
    });

  } catch (error) {
    console.error('Error generating secret key:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Lỗi server' 
    }, { status: 500 });
  }
}

