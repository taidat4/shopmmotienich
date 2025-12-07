import fs from 'fs';
import path from 'path';

// Telegram config
const TELEGRAM_BOT_TOKEN = '8576181647:AAGvi2OmMXfSdQqr8z3yVOLwlq1xfMNdWRA';
const TELEGRAM_ADMIN_ID = '8058736254';

const INVENTORY_FILE = path.join(process.cwd(), 'src/data/inventory.json');

interface InventoryProduct {
  productId: number;
  productName: string;
  sheetName: string;
  accounts: string[]; // Mỗi account là 1 string, lấy từ trên xuống dưới
  lastSync: string;
}

interface InventoryData {
  [productId: string]: InventoryProduct;
}

// Đọc inventory từ file
export const getInventory = (): InventoryData => {
  try {
    if (!fs.existsSync(INVENTORY_FILE)) {
      fs.writeFileSync(INVENTORY_FILE, '{}', 'utf8');
      return {};
    }
    const data = fs.readFileSync(INVENTORY_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('[Inventory] Lỗi đọc file:', error);
    return {};
  }
};

// Lưu inventory vào file
export const saveInventory = (data: InventoryData): void => {
  try {
    fs.writeFileSync(INVENTORY_FILE, JSON.stringify(data, null, 2), 'utf8');
    console.log('[Inventory] Đã lưu inventory');
  } catch (error) {
    console.error('[Inventory] Lỗi lưu file:', error);
  }
};

// Gửi thông báo Telegram
const sendTelegramNotification = async (message: string) => {
  try {
    await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TELEGRAM_ADMIN_ID,
        text: message,
        parse_mode: 'Markdown'
      })
    });
    console.log('[Telegram] Đã gửi thông báo');
  } catch (error) {
    console.error('[Telegram] Lỗi gửi:', error);
  }
};

// =====================================================
// LẤY HÀNG TỪ INVENTORY - LẤY TỪ TRÊN XUỐNG DƯỚI
// =====================================================
export const getAndLockAccountLocal = async (productId: number): Promise<{
  success: boolean;
  account?: string;
  remaining?: number;
  message?: string;
  sheetName?: string;
  productName?: string;
}> => {
  console.log(`\n[Inventory] ========================================`);
  console.log(`[Inventory] Lấy hàng cho product ID: ${productId}`);
  
  const inventory = getInventory();
  const product = inventory[productId.toString()];
  
  if (!product) {
    console.log(`[Inventory] ❌ Không tìm thấy sản phẩm ID ${productId}`);
    return { success: false, message: `Không tìm thấy sản phẩm ID ${productId} trong kho` };
  }
  
  console.log(`[Inventory] Sản phẩm: ${product.productName}`);
  console.log(`[Inventory] Số lượng còn: ${product.accounts.length}`);
  
  if (!product.accounts || product.accounts.length === 0) {
    console.log(`[Inventory] ❌ Hết hàng!`);
    await sendTelegramNotification(`🚨 *HẾT HÀNG*\n\n📦 Sản phẩm: ${product.productName}\n📋 ID: ${productId}\n\n⚠️ Vui lòng bổ sung hàng!`);
    return { success: false, message: 'Hết hàng (Out of stock)' };
  }
  
  // Lấy account ĐẦU TIÊN (từ trên xuống dưới)
  const account = product.accounts.shift()!; // shift() lấy và xóa phần tử đầu tiên
  
  console.log(`[Inventory] ✓ Lấy account: ${account.substring(0, 40)}...`);
  console.log(`[Inventory] Còn lại: ${product.accounts.length}`);
  
  // Lưu lại inventory
  inventory[productId.toString()] = {
    ...product,
    lastSync: new Date().toISOString()
  };
  saveInventory(inventory);
  
  // Cảnh báo nếu sắp hết
  const remaining = product.accounts.length;
  if (remaining === 0) {
    await sendTelegramNotification(`🚨 *HẾT HÀNG*\n\n📦 Sản phẩm: ${product.productName}\n📋 ID: ${productId}\n\n⚠️ Sản phẩm cuối cùng vừa được bán!`);
  } else if (remaining <= 5) {
    await sendTelegramNotification(`⚠️ *SẮP HẾT HÀNG*\n\n📦 Sản phẩm: ${product.productName}\n📋 ID: ${productId}\n📊 Còn lại: *${remaining}* sản phẩm`);
  }
  
  console.log(`[Inventory] ========================================\n`);
  
  return {
    success: true,
    account: account,
    remaining: remaining,
    sheetName: product.sheetName,
    productName: product.productName
  };
};

// Đếm số lượng còn lại
export const getInventoryCountLocal = (productId: number): number => {
  const inventory = getInventory();
  const product = inventory[productId.toString()];
  return product?.accounts?.length || 0;
};

// Thêm accounts vào inventory (để bot Telegram có thể push)
export const addAccountsToInventory = (
  productId: number, 
  productName: string,
  sheetName: string,
  accounts: string[]
): { success: boolean; message: string } => {
  const inventory = getInventory();
  
  if (inventory[productId.toString()]) {
    // Nếu sản phẩm đã tồn tại, thêm accounts vào cuối
    inventory[productId.toString()].accounts.push(...accounts);
  } else {
    // Tạo mới
    inventory[productId.toString()] = {
      productId,
      productName,
      sheetName,
      accounts,
      lastSync: new Date().toISOString()
    };
  }
  
  saveInventory(inventory);
  return { 
    success: true, 
    message: `Đã thêm ${accounts.length} accounts cho sản phẩm ${productName}` 
  };
};

