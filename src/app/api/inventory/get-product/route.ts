// API lấy sản phẩm từ kho và đánh dấu đã bán
// Web gọi API này khi khách mua hàng

import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const inventoryFilePath = path.join(process.cwd(), 'src/data/inventory.json');

// Telegram Bot config để thông báo hết hàng
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '8576181647:AAGvi2OmMXfSdQqr8z3yVOLwlq1xfMNdWRA';
const TELEGRAM_ADMIN_ID = process.env.TELEGRAM_ADMIN_ID || '8058736254';

// Đọc inventory
const getInventory = () => {
  try {
    if (fs.existsSync(inventoryFilePath)) {
      const fileData = fs.readFileSync(inventoryFilePath, 'utf8');
      return JSON.parse(fileData);
    }
  } catch (error) {
    console.error('Error reading inventory:', error);
  }
  return {};
};

// Lưu inventory
const saveInventory = (inventory: any) => {
  fs.writeFileSync(inventoryFilePath, JSON.stringify(inventory, null, 2));
};

// Gửi thông báo Telegram khi hết hàng
const sendOutOfStockNotification = async (productId: string, productName: string) => {
  try {
    const message = `🚨 *CẢNH BÁO HẾT HÀNG*\n\n` +
      `📦 Sản phẩm: *${productName}*\n` +
      `🆔 ID: ${productId}\n\n` +
      `⚠️ Kho hàng đã hết, vui lòng bổ sung thêm sản phẩm!`;

    await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TELEGRAM_ADMIN_ID,
        text: message,
        parse_mode: 'Markdown'
      })
    });
    
    console.log(`[Telegram] Đã gửi thông báo hết hàng cho sản phẩm ${productId}`);
  } catch (error) {
    console.error('Error sending Telegram notification:', error);
  }
};

// Gửi thông báo kho sắp hết
const sendLowStockNotification = async (productId: string, productName: string, remaining: number) => {
  try {
    const message = `⚠️ *CẢNH BÁO KHO SẮP HẾT*\n\n` +
      `📦 Sản phẩm: *${productName}*\n` +
      `🆔 ID: ${productId}\n` +
      `📊 Còn lại: *${remaining}* sản phẩm\n\n` +
      `💡 Hãy bổ sung thêm sản phẩm vào kho!`;

    await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TELEGRAM_ADMIN_ID,
        text: message,
        parse_mode: 'Markdown'
      })
    });
  } catch (error) {
    console.error('Error sending low stock notification:', error);
  }
};

// POST: Lấy sản phẩm từ kho (khi khách mua)
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { productId, quantity = 1, orderCode, customerName } = body;

    if (!productId) {
      return NextResponse.json({ 
        success: false, 
        message: 'Thiếu productId' 
      }, { status: 400 });
    }

    const inventory = getInventory();
    const product = inventory[productId];

    // Kiểm tra sản phẩm có trong kho không
    if (!product || !product.accounts || product.accounts.length === 0) {
      // Gửi thông báo hết hàng
      await sendOutOfStockNotification(productId, product?.productName || `Sản phẩm ${productId}`);
      
      return NextResponse.json({ 
        success: false, 
        message: 'Hết hàng',
        outOfStock: true
      }, { status: 400 });
    }

    // Kiểm tra đủ số lượng không
    if (product.accounts.length < quantity) {
      return NextResponse.json({ 
        success: false, 
        message: `Không đủ hàng. Còn ${product.accounts.length} sản phẩm`,
        available: product.accounts.length
      }, { status: 400 });
    }

    // Lấy sản phẩm ra (FIFO - lấy từ đầu)
    const takenAccounts = product.accounts.splice(0, quantity);
    inventory[productId].lastUpdated = new Date().toISOString();
    
    // Lưu lại inventory
    saveInventory(inventory);

    // Kiểm tra số lượng còn lại và gửi cảnh báo nếu cần
    const remaining = product.accounts.length;
    
    if (remaining === 0) {
      // Hết hàng hoàn toàn
      await sendOutOfStockNotification(productId, product.productName);
    } else if (remaining <= 5) {
      // Cảnh báo kho sắp hết
      await sendLowStockNotification(productId, product.productName, remaining);
    }

    console.log(`[Inventory] Lấy ${quantity} sản phẩm ${productId}. Còn lại: ${remaining}`);

    return NextResponse.json({
      success: true,
      accounts: takenAccounts,
      remaining: remaining,
      productName: product.productName
    });

  } catch (error) {
    console.error('Error getting product from inventory:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Lỗi server' 
    }, { status: 500 });
  }
}

// GET: Kiểm tra số lượng tồn kho
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get('productId');

    const inventory = getInventory();

    if (productId) {
      const product = inventory[productId];
      return NextResponse.json({
        success: true,
        productId,
        productName: product?.productName || null,
        available: product?.accounts?.length || 0,
        inStock: (product?.accounts?.length || 0) > 0
      });
    }

    // Trả về tất cả
    const summary = Object.entries(inventory).map(([id, p]: [string, any]) => ({
      productId: id,
      productName: p.productName,
      available: p.accounts?.length || 0
    }));

    return NextResponse.json({
      success: true,
      inventory: summary
    });

  } catch (error) {
    console.error('Error checking inventory:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Lỗi server' 
    }, { status: 500 });
  }
}


















