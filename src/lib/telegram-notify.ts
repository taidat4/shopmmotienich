// Telegram Notification Service for Orders

const TELEGRAM_BOT_TOKEN = '8576181647:AAGvi2OmMXfSdQqr8z3yVOLwlq1xfMNdWRA';
const TELEGRAM_CHAT_ID = '8058736254';

interface OrderNotification {
  orderCode: string;
  invoiceId?: string;
  productId?: number;
  productName: string;
  quantity: number;
  totalPrice: number;
  customerName: string;
  customerUsername: string;
  duration?: string;
  plan?: string;
  accounts?: string[];
}

export const sendOrderNotification = async (order: OrderNotification): Promise<boolean> => {
  try {
    const now = new Date();
    const dateStr = now.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
    const timeStr = now.toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });

    // Format thông tin đơn hàng chi tiết
    let orderDetails = '';
    
    if (order.invoiceId) {
      orderDetails += `🆔 Invoice ID: ${order.invoiceId}\n`;
    }
    
    if (order.productId) {
      orderDetails += `📋 Product ID: ${order.productId}\n`;
    }
    
    if (order.duration) {
      orderDetails += `⏱️ Thời hạn/Loại: ${order.duration}\n`;
    }
    
    if (order.plan) {
      orderDetails += `📝 Gói: ${order.plan}\n`;
    }
    
    // Hiển thị accounts nếu có (để tiện bảo hành)
    let accountsInfo = '';
    if (order.accounts && order.accounts.length > 0) {
      if (order.accounts.length <= 5) {
        // Hiển thị tất cả nếu <= 5 accounts
        accountsInfo = `\n📦 TÀI KHOẢN ĐÃ BÁN (${order.accounts.length}):\n`;
        order.accounts.forEach((acc, idx) => {
          // Hiển thị tối đa 80 ký tự, nếu dài hơn thì cắt
          const displayAcc = acc.length > 80 ? acc.substring(0, 80) + '...' : acc;
          accountsInfo += `${idx + 1}. ${displayAcc}\n`;
        });
      } else {
        // Nếu có nhiều hơn 5 accounts, chỉ hiển thị 5 đầu và tổng số
        accountsInfo = `\n📦 TÀI KHOẢN ĐÃ BÁN (${order.accounts.length} tài khoản):\n`;
        for (let i = 0; i < 5; i++) {
          const displayAcc = order.accounts[i].length > 80 
            ? order.accounts[i].substring(0, 80) + '...' 
            : order.accounts[i];
          accountsInfo += `${i + 1}. ${displayAcc}\n`;
        }
        accountsInfo += `... và ${order.accounts.length - 5} tài khoản khác\n`;
        accountsInfo += `💡 Xem chi tiết trong orders.json hoặc invoices.json\n`;
      }
    }

    const message = `
💰💰💰 SẾP ƠI TIỀN VỀ TIỀN VỀ! 💰💰💰

🎉 ĐƠN HÀNG MỚI HOÀN THÀNH!

📦 Mã đơn: ${order.orderCode}
🛍️ Sản phẩm: ${order.productName}
📊 Số lượng: ${order.quantity}
💵 Tổng tiền: ${order.totalPrice.toLocaleString('vi-VN')}đ

${orderDetails}👤 Khách hàng: ${order.customerName || order.customerUsername}
🆔 Username: @${order.customerUsername}

${accountsInfo}📅 Ngày: ${dateStr}
⏰ Giờ: ${timeStr}

✅ Đã trừ hàng từ kho Google Sheets
━━━━━━━━━━━━━━━━━━━━
🏪 SHOP MMO TIỆN ÍCH
    `.trim();

    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: message,
        parse_mode: 'HTML',
      }),
    });

    const data = await response.json();
    
    if (!data.ok) {
      console.error('Telegram notification failed:', data);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error sending Telegram notification:', error);
    return false;
  }
};

// Gửi thông báo hết hàng
export const sendOutOfStockNotification = async (productName: string, productId: number): Promise<boolean> => {
  try {
    const message = `
⚠️ CẢNH BÁO HẾT HÀNG ⚠️

🛍️ Sản phẩm: ${productName}
🆔 ID: ${productId}

📦 Kho hàng đã hết, vui lòng bổ sung!

━━━━━━━━━━━━━━━━━━━━
🏪 SHOP MMO TIỆN ÍCH
    `.trim();

    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: message,
      }),
    });

    return response.ok;
  } catch (error) {
    console.error('Error sending out of stock notification:', error);
    return false;
  }
};

