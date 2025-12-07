import { NextResponse } from 'next/server';
import { addCustomerMessage } from '../../../../lib/admin-chat';

export async function POST(req: Request) {
  try {
    const { sessionId, message, customerInfo } = await req.json();
    
    if (!sessionId || !message) {
      return NextResponse.json({ 
        success: false, 
        error: 'Missing sessionId or message' 
      }, { status: 400 });
    }
    
    // Lưu tin nhắn của khách vào session (kèm tên khách)
    const customerName = customerInfo?.name || 'Khách';
    const session = await addCustomerMessage(sessionId, message, customerName);
    
    return NextResponse.json({ 
      success: true, 
      message: 'Tin nhắn đã được gửi. Admin sẽ phản hồi sớm nhất!',
      sessionId
    });
    
  } catch (error) {
    console.error('Admin chat send error:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Internal server error' 
    }, { status: 500 });
  }
}

