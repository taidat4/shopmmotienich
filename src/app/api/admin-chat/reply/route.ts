import { NextResponse } from 'next/server';
import { addAdminMessage } from '../../../../lib/admin-chat';

export async function POST(req: Request) {
  try {
    const { sessionId, message } = await req.json();
    
    if (!sessionId || !message) {
      return NextResponse.json({ 
        success: false, 
        error: 'Missing sessionId or message' 
      }, { status: 400 });
    }
    
    // Thêm tin nhắn từ admin vào session
    const session = await addAdminMessage(sessionId, message);
    
    if (!session) {
      return NextResponse.json({ 
        success: false, 
        error: 'Session not found' 
      }, { status: 404 });
    }
    
    return NextResponse.json({ 
      success: true, 
      message: 'Reply sent successfully',
      session
    });
    
  } catch (error) {
    console.error('Admin reply error:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Internal server error' 
    }, { status: 500 });
  }
}






















