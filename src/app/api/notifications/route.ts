// API lấy thông báo của user
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const notificationsFilePath = path.join(process.cwd(), 'src/data/notifications.json');

const getNotifications = () => {
  try {
    if (!fs.existsSync(notificationsFilePath)) {
      fs.writeFileSync(notificationsFilePath, JSON.stringify([], null, 2));
      return [];
    }
    const fileData = fs.readFileSync(notificationsFilePath, 'utf8');
    return JSON.parse(fileData);
  } catch (error) {
    return [];
  }
};

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const username = searchParams.get('username');

    if (!username) {
      return NextResponse.json({ 
        success: false, 
        message: 'Thiếu username' 
      }, { status: 400 });
    }

    const allNotifications = getNotifications();
    
    // Lọc thông báo của user này, sắp xếp mới nhất trước
    const userNotifications = allNotifications
      .filter((n: any) => n.username === username)
      .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 20); // Chỉ lấy 20 thông báo gần nhất

    return NextResponse.json({
      success: true,
      notifications: userNotifications
    });

  } catch (error) {
    console.error('Error getting notifications:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Lỗi server' 
    }, { status: 500 });
  }
}

// Đánh dấu đã đọc
export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { username, notificationId } = body;

    if (!username) {
      return NextResponse.json({ 
        success: false, 
        message: 'Thiếu username' 
      }, { status: 400 });
    }

    const notifications = getNotifications();
    
    if (notificationId) {
      // Đánh dấu 1 thông báo
      const index = notifications.findIndex((n: any) => n.id === notificationId && n.username === username);
      if (index !== -1) {
        notifications[index].read = true;
      }
    } else {
      // Đánh dấu tất cả của user
      notifications.forEach((n: any) => {
        if (n.username === username) {
          n.read = true;
        }
      });
    }

    fs.writeFileSync(notificationsFilePath, JSON.stringify(notifications, null, 2));

    return NextResponse.json({
      success: true,
      message: 'Đã đánh dấu đã đọc'
    });

  } catch (error) {
    console.error('Error updating notifications:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Lỗi server' 
    }, { status: 500 });
  }
}























