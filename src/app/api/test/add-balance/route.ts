// API Test: Cộng tiền thủ công cho user (CHỈ DÙNG ĐỂ TEST)
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const usersFilePath = path.join(process.cwd(), 'src/data/users.json');

// Hàm đọc users từ file
const getUsers = () => {
  try {
    const fileData = fs.readFileSync(usersFilePath, 'utf8');
    return JSON.parse(fileData);
  } catch (error) {
    return [];
  }
};

// Hàm ghi users vào file
const saveUsers = (users: any[]) => {
  fs.writeFileSync(usersFilePath, JSON.stringify(users, null, 2));
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { username, amount } = body;

    if (!username || !amount) {
      return NextResponse.json({ 
        success: false, 
        message: 'Thiếu thông tin username hoặc amount' 
      }, { status: 400 });
    }

    if (isNaN(amount) || amount <= 0) {
      return NextResponse.json({ 
        success: false, 
        message: 'Số tiền không hợp lệ' 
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

    // Khởi tạo balance nếu chưa có
    if (!user.balance) {
      user.balance = 0;
    }

    // Cộng tiền
    const oldBalance = user.balance;
    user.balance = (user.balance || 0) + parseInt(amount);
    
    // Lưu lại
    saveUsers(users);

    return NextResponse.json({ 
      success: true, 
      message: 'Đã cộng tiền thành công',
      data: {
        username: user.username,
        oldBalance: oldBalance,
        addedAmount: parseInt(amount),
        newBalance: user.balance
      }
    });

  } catch (error) {
    console.error('Error adding balance:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Lỗi server' 
    }, { status: 500 });
  }
}

// GET: Xem số dư của user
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
      data: {
        username: user.username,
        balance: user.balance || 0
      }
    });

  } catch (error) {
    console.error('Error getting balance:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Lỗi server' 
    }, { status: 500 });
  }
}



