import { NextResponse } from 'next/server';
import { getUnreadAdminMessages, getAdminChatSession } from '../../../../lib/admin-chat';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get('sessionId');
    
    if (!sessionId) {
      return NextResponse.json({ 
        success: false, 
        error: 'Missing sessionId' 
      }, { status: 400 });
    }
    
    // Lấy session để check trạng thái tin nhắn
    const session = await getAdminChatSession(sessionId);
    
    // Lấy tin nhắn chưa đọc từ admin
    const unreadMessages = await getUnreadAdminMessages(sessionId);
    
    // Kiểm tra xem tin nhắn của khách đã được admin xem chưa
    const customerMessagesRead = session?.messages
      .filter(m => !m.isAdmin)
      .every(m => m.read) || false;
    
    return NextResponse.json({ 
      success: true, 
      messages: unreadMessages,
      hasNewMessages: unreadMessages.length > 0,
      allMessagesSeen: customerMessagesRead // Admin đã xem tất cả tin nhắn
    });
    
  } catch (error) {
    console.error('Poll error:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Internal server error' 
    }, { status: 500 });
  }
}

// Lấy toàn bộ lịch sử chat với admin
export async function POST(req: Request) {
  try {
    const { sessionId } = await req.json();
    
    if (!sessionId) {
      return NextResponse.json({ 
        success: false, 
        error: 'Missing sessionId' 
      }, { status: 400 });
    }
    
    const session = await getAdminChatSession(sessionId);
    
    return NextResponse.json({ 
      success: true, 
      session,
      isActive: session?.isActive || false
    });
    
  } catch (error) {
    console.error('Get session error:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Internal server error' 
    }, { status: 500 });
  }
}

