import { NextResponse } from 'next/server';
import { getAdminChatSession, saveAdminChatSession } from '../../../../lib/admin-chat';

// Đánh dấu tin nhắn đã xem khi admin mở cuộc hội thoại
export async function POST(req: Request) {
  try {
    const { sessionId } = await req.json();
    
    if (!sessionId) {
      return NextResponse.json({ success: false, error: 'Missing sessionId' }, { status: 400 });
    }
    
    const session = await getAdminChatSession(sessionId);
    
    if (!session) {
      return NextResponse.json({ success: false, error: 'Session not found' }, { status: 404 });
    }
    
    // Đánh dấu tất cả tin nhắn của khách là đã đọc
    let updated = false;
    session.messages = session.messages.map(msg => {
      if (!msg.isAdmin && !msg.read) {
        updated = true;
        return { ...msg, read: true };
      }
      return msg;
    });
    
    if (updated) {
      session.updatedAt = new Date().toISOString();
      await saveAdminChatSession(session);
    }
    
    return NextResponse.json({ success: true, updated });
    
  } catch (error) {
    console.error('Mark seen error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}






















