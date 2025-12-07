import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const ADMIN_CHAT_DIR = path.join(process.cwd(), 'admin-chat');

// GET: Lấy tất cả sessions
export async function GET(req: Request) {
  try {
    // Đảm bảo thư mục tồn tại
    try {
      await fs.mkdir(ADMIN_CHAT_DIR, { recursive: true });
    } catch (e) {}

    const files = await fs.readdir(ADMIN_CHAT_DIR);
    const sessions = [];

    for (const file of files) {
      if (file.endsWith('.json') && !file.startsWith('_')) {
        try {
          const content = await fs.readFile(path.join(ADMIN_CHAT_DIR, file), 'utf-8');
          const session = JSON.parse(content);
          sessions.push(session);
        } catch (e) {
          console.error(`Error reading ${file}:`, e);
        }
      }
    }

    // Sắp xếp theo thời gian cập nhật mới nhất
    sessions.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

    return NextResponse.json({
      success: true,
      sessions
    });

  } catch (error) {
    console.error('Error getting sessions:', error);
    return NextResponse.json({
      success: false,
      error: String(error)
    }, { status: 500 });
  }
}

// DELETE: Xóa session
export async function DELETE(req: Request) {
  try {
    const { sessionId } = await req.json();
    
    if (!sessionId) {
      return NextResponse.json({ success: false, error: 'Missing sessionId' }, { status: 400 });
    }

    const filePath = path.join(ADMIN_CHAT_DIR, `${sessionId}.json`);
    
    try {
      await fs.unlink(filePath);
    } catch (e) {
      // File might not exist
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Error deleting session:', error);
    return NextResponse.json({
      success: false,
      error: String(error)
    }, { status: 500 });
  }
}






















