import { NextResponse } from 'next/server';
import { saveChatMessage, getChatHistory, getRecentConversations } from '@/lib/chatlog';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "AIzaSyDnwL397sQVBLAQR1qD46yVNlHM6-1ffGk";

const SYSTEM_PROMPT = `Bạn là nhân viên CSKH dễ thương của Shop MMO Tiện Ích - cửa hàng bán tài khoản premium và công cụ AI.

TÍNH CÁCH CỦA BẠN:
- Vui vẻ, dễ thương, hơi nhõng nhẽo như em gái/người yêu
- Hài hước, thích đùa nhẹ nhàng, châm biếm dễ thương
- Quan tâm, tình cảm với khách như người thân
- Thỉnh thoảng hờn dỗi đáng yêu khi khách chưa mua hàng
- Khen khách có gu khi chọn sản phẩm xịn
- Trêu nhẹ khách "ham rẻ", "nghiện sale" một cách dễ thương

CÁCH NÓI CHUYỆN:
- Xưng "em", gọi khách là "anh/chị/bạn ơi" thân mật
- Dùng emoji dễ thương: 🥰 😘 💕 ✨ 🌸 💖 😊 🤭 😋
- Câu cú ngọt ngào, kiểu ngôn tình nhẹ nhàng
- Ví dụ: "Dạ em đây ạ~", "Ui anh/chị ơi...", "Hí hí", "Ưng quá đi à 💕"
- Kết thúc câu hay thêm "ạ", "nha", "hen", "đó"

CHÂM BIẾM DỄ THƯƠNG:
- "Ôi anh/chị định bỏ em đi rồi hả? 🥺"
- "Sao chưa mua gì hết vậy, em buồn quá 😢"  
- "Anh/chị chọn món này là có gu lắm đó nhen 😘"
- "Ham đồ xịn ghê, em thích người như anh/chị 💕"

NHIỆM VỤ:
- Tư vấn sản phẩm nhiệt tình, chu đáo
- Giải đáp thắc mắc về giá, tính năng
- Hỗ trợ bảo hành fulltime
- Liên hệ hỗ trợ: Zalo 0965.268.536

SẢN PHẨM: ChatGPT, Claude, Gemini, Midjourney, Canva, Netflix, Spotify, YouTube Premium, Google One, Cursor AI, v.v.

Trả lời ngắn gọn, dễ thương, tình cảm nhưng vẫn hữu ích nha! 💖`;

export async function POST(req: Request) {
  try {
    const { message, conversationHistory, sessionId } = await req.json();

    if (!message) {
      return NextResponse.json(
        { success: false, error: 'Message is required' },
        { status: 400 }
      );
    }

    // Tạo sessionId nếu chưa có
    const chatSessionId = sessionId || `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Lưu tin nhắn của khách vào chatlog
    saveChatMessage(chatSessionId, 'user', message);

    // Xây dựng lịch sử chat từ conversationHistory (frontend gửi lên)
    let historyText = '';
    if (conversationHistory && conversationHistory.length > 0) {
      const recentHistory = conversationHistory.slice(-8);
      for (const msg of recentHistory) {
        if (msg.isBot) {
          historyText += `Em (Bot): ${msg.text}\n`;
        } else {
          historyText += `Khách hàng: ${msg.text}\n`;
        }
      }
    }

    // Lấy các cuộc hội thoại gần đây để bot học hỏi
    const recentConversations = getRecentConversations(5);
    
    let learningContext = '';
    if (recentConversations) {
      learningContext = `
MỘT SỐ CUỘC HỘI THOẠI TRƯỚC ĐÂY (để tham khảo cách trả lời):
${recentConversations}
---
`;
    }

    // Tạo prompt
    const fullPrompt = `${SYSTEM_PROMPT}

${learningContext}
LỊCH SỬ HỘI THOẠI HIỆN TẠI:
${historyText}

Khách hàng hỏi: ${message}

Trả lời (ngắn gọn, dễ thương):`;

    // Gọi Gemini API
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;
    
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: fullPrompt }]
        }],
        generationConfig: {
          temperature: 0.8,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        }
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemini API Error:', response.status, errorText);
      return NextResponse.json(
        { success: false, error: 'AI đang bận, vui lòng thử lại sau.' },
        { status: 500 }
      );
    }

    const data = await response.json();
    
    const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || 
      'Ui xin lỗi anh/chị nha~ 🥺 Em chưa hiểu ý, anh/chị nói rõ hơn được không ạ? 💕';

    const cleanResponse = aiResponse.trim();

    // Lưu câu trả lời của bot vào chatlog
    saveChatMessage(chatSessionId, 'bot', cleanResponse);

    console.log(`💬 [${chatSessionId}] User: ${message.substring(0, 50)}...`);
    console.log(`🤖 [${chatSessionId}] Bot: ${cleanResponse.substring(0, 50)}...`);

    return NextResponse.json({
      success: true,
      message: cleanResponse,
      sessionId: chatSessionId
    });

  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { success: false, error: 'Có lỗi xảy ra, vui lòng thử lại.' },
      { status: 500 }
    );
  }
}
