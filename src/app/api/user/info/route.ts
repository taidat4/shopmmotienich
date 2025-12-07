import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const USERS_FILE = path.join(process.cwd(), 'src', 'data', 'users.json');

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const username = searchParams.get('username');
    
    if (!username) {
      return NextResponse.json({ success: false, error: 'Missing username' }, { status: 400 });
    }
    
    // Đọc file users
    let users: any[] = [];
    try {
      const content = await fs.readFile(USERS_FILE, 'utf-8');
      users = JSON.parse(content);
    } catch (e) {
      return NextResponse.json({ success: false, error: 'Users file not found' }, { status: 404 });
    }
    
    // Tìm user
    const user = users.find(u => u.username === username);
    
    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }
    
    // Trả về thông tin user (không bao gồm password)
    const { password, ...safeUser } = user;
    
    return NextResponse.json({
      success: true,
      user: {
        ...safeUser,
        balance: safeUser.balance || 0,
        totalDeposit: safeUser.totalDeposit || 0,
        totalSpent: safeUser.totalSpent || 0,
        totalOrders: safeUser.totalOrders || 0,
        createdAt: safeUser.createdAt || new Date().toISOString(),
        avatar: safeUser.avatar || null
      }
    });
    
  } catch (error) {
    console.error('Get user info error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// Cập nhật avatar user
export async function POST(req: Request) {
  try {
    const { username, avatar } = await req.json();
    
    if (!username) {
      return NextResponse.json({ success: false, error: 'Missing username' }, { status: 400 });
    }
    
    // Đọc file users
    let users: any[] = [];
    try {
      const content = await fs.readFile(USERS_FILE, 'utf-8');
      users = JSON.parse(content);
    } catch (e) {
      return NextResponse.json({ success: false, error: 'Users file not found' }, { status: 404 });
    }
    
    // Tìm và cập nhật user
    const userIndex = users.findIndex(u => u.username === username);
    
    if (userIndex === -1) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }
    
    users[userIndex].avatar = avatar;
    
    // Lưu file
    await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');
    
    return NextResponse.json({ success: true, message: 'Avatar updated' });
    
  } catch (error) {
    console.error('Update avatar error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
