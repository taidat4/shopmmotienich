// ==========================================
// GOOGLE APPS SCRIPT API - KHÔNG CẦN SHARE EMAIL
// ==========================================

// Web App URL từ Google Apps Script (thay bằng URL của bạn)
// Lấy từ: Google Apps Script > Deploy > Web app > Copy URL
const WEB_APP_URL = process.env.GOOGLE_APPS_SCRIPT_URL || 'YOUR_WEB_APP_URL_HERE';

if (WEB_APP_URL === 'YOUR_WEB_APP_URL_HERE') {
  console.warn('[Apps Script] ⚠ Chưa cấu hình WEB_APP_URL! Vui lòng set GOOGLE_APPS_SCRIPT_URL trong .env.local');
}

// ==========================================
// 1. LẤY TÊN SHEET TỪ PRODUCT ID
// ==========================================
export const getSheetNameByProductId = async (productId: number): Promise<string | null> => {
  try {
    console.log(`\n[Apps Script API] ========================================`);
    console.log(`[Apps Script API] Tìm sheet cho product ID: ${productId}`);
    console.log(`[Apps Script API] Web App URL: ${WEB_APP_URL}`);
    
    if (WEB_APP_URL === 'YOUR_WEB_APP_URL_HERE') {
      console.error(`[Apps Script API] ❌ Chưa cấu hình GOOGLE_APPS_SCRIPT_URL trong .env.local!`);
      return null;
    }
    
    const url = `${WEB_APP_URL}?action=getSheetName&productId=${productId}`;
    console.log(`[Apps Script API] Gọi URL: ${url}`);
    
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'follow' // Google Apps Script có thể redirect
    });
    
    if (!response.ok) {
      const text = await response.text();
      console.error(`[Apps Script API] ❌ HTTP Error ${response.status}: ${text}`);
      return null;
    }
    
    const data = await response.json();
    console.log(`[Apps Script API] Response:`, JSON.stringify(data, null, 2));
    
    if (data.success) {
      console.log(`[Apps Script API] ✓ Tìm thấy sheet: "${data.sheetName}"`);
      return data.sheetName;
    } else {
      console.log(`[Apps Script API] ❌ ${data.message}`);
      return null;
    }
  } catch (error: any) {
    console.error(`[Apps Script API] ❌ LỖI:`, error?.message || error);
    return null;
  }
};

// ==========================================
// 2. LẤY SỐ LƯỢNG HÀNG
// ==========================================
export const getInventoryCount = async (productId: number): Promise<number> => {
  try {
    console.log(`\n[Apps Script API] ========================================`);
    console.log(`[Apps Script API] Đếm số lượng hàng cho product ID: ${productId}`);
    console.log(`[Apps Script API] Web App URL: ${WEB_APP_URL}`);
    
    if (WEB_APP_URL === 'YOUR_WEB_APP_URL_HERE') {
      console.error(`[Apps Script API] ❌ Chưa cấu hình GOOGLE_APPS_SCRIPT_URL trong .env.local!`);
      return 0;
    }
    
    const url = `${WEB_APP_URL}?action=getStock&productId=${productId}`;
    console.log(`[Apps Script API] Gọi URL: ${url}`);
    
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'follow'
    });
    
    if (!response.ok) {
      const text = await response.text();
      console.error(`[Apps Script API] ❌ HTTP Error ${response.status}: ${text}`);
      return 0;
    }
    
    const data = await response.json();
    console.log(`[Apps Script API] Response:`, JSON.stringify(data, null, 2));
    
    if (data.success) {
      console.log(`[Apps Script API] ✓ Số lượng hàng CHƯA BÁN: ${data.stock}`);
      return data.stock || 0;
    } else {
      console.log(`[Apps Script API] ⚠ ${data.message}`);
      return 0;
    }
  } catch (error: any) {
    console.error(`[Apps Script API] ❌ LỖI:`, error?.message || error);
    return 0;
  }
};

// ==========================================
// 3. LẤY NHIỀU HÀNG VÀ ĐÁNH DẤU ĐÃ BÁN
// ==========================================
export const getAndLockMultipleAccounts = async (
  productId: number, 
  quantity: number = 1,
  orderCode?: string
): Promise<{
  success: boolean;
  accounts?: string[];
  remaining?: number;
  sheetName?: string;
  message?: string;
}> => {
  try {
    console.log(`\n[Apps Script] ========================================`);
    console.log(`[Apps Script] Lấy ${quantity} sản phẩm cho product ID: ${productId}`);
    
    const url = WEB_APP_URL;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      redirect: 'follow',
      body: JSON.stringify({
        action: 'getAndLockAccounts',
        productId: productId,
        quantity: quantity,
        orderCode: orderCode
      })
    });
    
    if (!response.ok) {
      const text = await response.text();
      console.error(`[Apps Script] ❌ HTTP Error ${response.status}: ${text}`);
      return {
        success: false,
        message: `HTTP Error ${response.status}: ${text}`
      };
    }
    
    const data = await response.json();
    
    if (data.success) {
      console.log(`[Apps Script] ✓ Đã lấy ${data.accounts.length} accounts`);
      console.log(`[Apps Script] Còn lại: ${data.remaining}`);
      return {
        success: true,
        accounts: data.accounts,
        remaining: data.remaining,
        sheetName: data.sheetName
      };
    } else {
      console.log(`[Apps Script] ❌ ${data.message}`);
      return {
        success: false,
        message: data.message
      };
    }
  } catch (error: any) {
    console.error(`[Apps Script] ❌ LỖI:`, error?.message || error);
    return {
      success: false,
      message: 'Lỗi hệ thống: ' + (error?.message || 'Unknown')
    };
  }
};

