import { NextResponse } from 'next/server';

// Telegram Bot Token
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '8453748966:AAG1XA4P41h5i-SejR0x-5dNToR_VLVD0eI';
const ADMIN_TELEGRAM_ID = '8058736254'; // ID Telegram của admin

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const action = searchParams.get('action');
    
    // Lấy danh sách updates để xem chat_id của người đã /start
    if (action === 'updates') {
      const updatesResponse = await fetch(
        `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getUpdates`
      );
      const updatesData = await updatesResponse.json();
      
      // Lọc ra các chat_id unique
      const chatIds = updatesData.result?.map((update: any) => ({
        chat_id: update.message?.chat?.id,
        username: update.message?.chat?.username,
        first_name: update.message?.chat?.first_name,
        text: update.message?.text,
        date: new Date(update.message?.date * 1000).toLocaleString('vi-VN')
      })).filter((item: any) => item.chat_id) || [];
      
      return NextResponse.json({
        success: true,
        message: 'Danh sách người đã nhắn cho bot:',
        chats: chatIds,
        hint: 'Tìm chat_id của bạn trong danh sách trên và cập nhật vào code!'
      });
    }
    
    // Test gửi tin nhắn đến Telegram
    const testMessage = `🔔 TEST từ Shop MMO Tiện Ích

Nếu bạn nhận được tin nhắn này, hệ thống hoạt động bình thường!

⏰ ${new Date().toLocaleString('vi-VN')}`;

    const telegramResponse = await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: ADMIN_TELEGRAM_ID,
          text: testMessage,
          parse_mode: 'Markdown'
        })
      }
    );
    
    const telegramData = await telegramResponse.json();
    
    return NextResponse.json({ 
      success: telegramData.ok,
      message: telegramData.ok 
        ? '✅ Gửi thành công! Kiểm tra Telegram của bạn.' 
        : '❌ Gửi thất bại!',
      telegramResponse: telegramData,
      config: {
        botTokenLength: TELEGRAM_BOT_TOKEN.length,
        adminId: ADMIN_TELEGRAM_ID
      },
      hint: !telegramData.ok 
        ? 'Truy cập /api/admin-chat/test?action=updates để xem chat_id đúng của bạn!' 
        : null
    });
    
  } catch (error) {
    return NextResponse.json({ 
      success: false, 
      error: String(error)
    }, { status: 500 });
  }
}

