import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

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

// GET - Lấy thông tin profile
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

    // Đảm bảo các trường cần thiết tồn tại
    const userProfile = {
      username: user.username,
      email: user.email || '',
      phone: user.phone || '',
      fullName: user.fullName || '',
      balance: user.balance || 0,
      totalDeposit: user.totalDeposit || 0,
      totalSpent: user.totalSpent || 0,
      totalOrders: user.totalOrders || 0,
      createdAt: user.createdAt || new Date().toISOString(),
      lastLogin: user.lastLogin || null,
      avatar: user.avatar || null,
    };

    return NextResponse.json({
      success: true,
      user: userProfile
    });

  } catch (error) {
    console.error('Error getting user profile:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Lỗi server' 
    }, { status: 500 });
  }
}

// PUT - Cập nhật thông tin profile
export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { username, fullName, phone, email } = body;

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

    // Cập nhật thông tin
    if (fullName !== undefined) users[userIndex].fullName = fullName;
    if (phone !== undefined) users[userIndex].phone = phone;
    if (email !== undefined) users[userIndex].email = email;

    // Cập nhật lastLogin
    users[userIndex].lastLogin = new Date().toISOString();

    saveUsers(users);

    return NextResponse.json({
      success: true,
      message: 'Cập nhật thông tin thành công',
      user: users[userIndex]
    });

  } catch (error) {
    console.error('Error updating user profile:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Lỗi server' 
    }, { status: 500 });
  }
}



