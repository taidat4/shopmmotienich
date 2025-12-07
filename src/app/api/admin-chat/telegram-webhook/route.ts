import { NextResponse } from 'next/server';
import { addAdminMessage, getSessionByTelegramMessage, getSessionMap } from '../../../../lib/admin-chat';

const ADMIN_TELEGRAM_ID = '8058736254';

export async function POST(req: Request) {
  try {
    const update = await req.json();
    
    console.log('Telegram webhook received:', JSON.stringify(update, null, 2));
    
    // Xử lý tin nhắn reply từ admin
    if (update.message?.reply_to_message) {
      const replyToMessageId = update.message.reply_to_message.message_id?.toString();
      const adminReplyText = update.message.text;
      const fromUserId = update.message.from?.id?.toString();
      
      // Kiểm tra xem có phải admin reply không
      if (fromUserId === ADMIN_TELEGRAM_ID && replyToMessageId && adminReplyText) {
        // Tìm sessionId từ message được reply
        const sessionId = await getSessionByTelegramMessage(replyToMessageId);
        
        if (sessionId) {
          // Thêm tin nhắn admin vào session
          await addAdminMessage(sessionId, adminReplyText);
          console.log(`Admin replied to session ${sessionId}: ${adminReplyText}`);
        } else {
          console.log('Session not found for telegram message:', replyToMessageId);
        }
      }
    }
    
    // Xử lý callback query (nút "Trả lời nhanh")
    if (update.callback_query) {
      const callbackData = update.callback_query.data;
      
      if (callbackData?.startsWith('reply_')) {
        const sessionId = callbackData.replace('reply_', '');
        
        // Gửi hướng dẫn cho admin
        const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '8453748966:AAG1XA4P41h5i-SejR0x-5dNToR_VLVD0eI';
        await fetch(
          `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/answerCallbackQuery`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              callback_query_id: update.callback_query.id,
              text: 'Reply tin nhắn phía trên để trả lời khách!',
              show_alert: true
            })
          }
        );
      }
    }
    
    return NextResponse.json({ ok: true });
    
  } catch (error) {
    console.error('Telegram webhook error:', error);
    return NextResponse.json({ ok: true }); // Always return ok to Telegram
  }
}

// Telegram gửi GET request để verify webhook
export async function GET(req: Request) {
  return NextResponse.json({ 
    status: 'Telegram webhook is active',
    timestamp: new Date().toISOString()
  });
}

