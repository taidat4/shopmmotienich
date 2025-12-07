import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const activityLogFilePath = path.join(process.cwd(), 'src/data/activity-logs.json');

const getActivityLogs = () => {
  try {
    if (!fs.existsSync(activityLogFilePath)) {
      return [];
    }
    const fileData = fs.readFileSync(activityLogFilePath, 'utf8');
    return JSON.parse(fileData);
  } catch (error) {
    return [];
  }
};

const saveActivityLogs = (logs: any[]) => {
  // Đảm bảo thư mục tồn tại
  const dir = path.dirname(activityLogFilePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(activityLogFilePath, JSON.stringify(logs, null, 2));
};

// GET - Lấy activity logs của user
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

    const logs = getActivityLogs();
    const userLogs = logs.filter((log: any) => log.username === username);

    return NextResponse.json({
      success: true,
      logs: userLogs
    });

  } catch (error) {
    console.error('Error getting activity logs:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Lỗi server' 
    }, { status: 500 });
  }
}

// POST - Tạo activity log mới
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { username, action, ipAddress, userAgent } = body;

    if (!username || !action) {
      return NextResponse.json({ 
        success: false, 
        message: 'Thiếu thông tin cần thiết' 
      }, { status: 400 });
    }

    const logs = getActivityLogs();
    
    const newLog = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      username,
      action,
      timestamp: new Date().toISOString(),
      ipAddress: ipAddress || 'Unknown',
      userAgent: userAgent || 'Unknown'
    };

    logs.push(newLog);
    saveActivityLogs(logs);

    return NextResponse.json({
      success: true,
      log: newLog
    });

  } catch (error) {
    console.error('Error creating activity log:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Lỗi server' 
    }, { status: 500 });
  }
}



