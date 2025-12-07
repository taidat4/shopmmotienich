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

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { username, currentPassword, newPassword } = body;

    if (!username || !currentPassword || !newPassword) {
      return NextResponse.json({ 
        success: false, 
        message: 'Thiếu thông tin cần thiết' 
      }, { status: 400 });
    }

    if (newPassword.length < 6) {
      return NextResponse.json({ 
        success: false, 
        message: 'Mật khẩu mới phải có ít nhất 6 ký tự' 
      }, { status: 400 });
    }

    const users = getUsers();
    const userIndex = users.findIndex((u: any) => u.username === username);

    if (userIndex === -1) {
      return NextResponse.json({ 
        success: false, 
        message: 'Người dùng không tồn tại' 
      }, { status: 404 });
    }

    const user = users[userIndex];

    // Kiểm tra mật khẩu hiện tại
    if (user.password !== currentPassword) {
      return NextResponse.json({ 
        success: false, 
        message: 'Mật khẩu hiện tại không đúng' 
      }, { status: 400 });
    }

    // Kiểm tra mật khẩu mới có khác mật khẩu cũ không
    if (user.password === newPassword) {
      return NextResponse.json({ 
        success: false, 
        message: 'Mật khẩu mới phải khác mật khẩu hiện tại' 
      }, { status: 400 });
    }

    // Cập nhật mật khẩu
    users[userIndex].password = newPassword;

    // Lưu lại
    saveUsers(users);

    return NextResponse.json({
      success: true,
      message: 'Đổi mật khẩu thành công'
    });

  } catch (error) {
    console.error('Error changing password:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Lỗi server' 
    }, { status: 500 });
  }
}



