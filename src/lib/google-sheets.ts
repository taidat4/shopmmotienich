import { google } from 'googleapis';
import fs from 'fs';
import path from 'path';

// Import Google Apps Script solution (không cần share email)
import * as AppsScriptAPI from './google-sheets-apps-script';

// Import config file để map nhanh
import { getSheetNameByProductId as getSheetNameFromConfig, PRODUCT_SHEET_MAPPING } from '../data/product-sheet-config';

// Flag để chuyển đổi giữa Service Account và Apps Script
// MẶC ĐỊNH DÙNG APPS SCRIPT (không cần share email)
// Nếu có GOOGLE_APPS_SCRIPT_URL thì dùng Apps Script, nếu không thì fallback về Service Account
const USE_APPS_SCRIPT = !!process.env.GOOGLE_APPS_SCRIPT_URL;

// ==========================================
// CẤU HÌNH GOOGLE SHEETS
// ==========================================

// ID của Spreadsheet "Danh Mục Sản Phẩm" (lấy từ URL)
// URL: https://docs.google.com/spreadsheets/d/1qI-kpaWbEZg-Nhqm3U4m5KMHSnTYlHhCh_qx0JrGRnE/edit
const SPREADSHEET_ID = '1qI-kpaWbEZg-Nhqm3U4m5KMHSnTYlHhCh_qx0JrGRnE';

// Đã bỏ MAIN_SHEET_NAME - chỉ dùng product-sheet-config.ts
// const MAIN_SHEET_NAME = 'Kho hàng web'; // KHÔNG DÙNG NỮA

// Đọc Service Account Credentials từ file JSON
const getServiceAccountCredentials = () => {
  try {
    const credentialsPath = path.join(process.cwd(), 'shop-bot-479114-1793b907076d.json');
    if (fs.existsSync(credentialsPath)) {
      const credentials = JSON.parse(fs.readFileSync(credentialsPath, 'utf8'));
      return {
        client_email: credentials.client_email,
        private_key: credentials.private_key
      };
    }
  } catch (error) {
    console.error('[Google Sheets] Lỗi đọc credentials file:', error);
  }
  
  // Fallback về hardcoded credentials nếu file không tồn tại
  return {
    client_email: "ten-gi-do@shop-bot-479114.iam.gserviceaccount.com",
    private_key: "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQDCCtTeYrK5BF+8\n4U6EvHQTCnfzr+943bK3A8S59JCr2hJ6SH8Q6vOgPYUNJzjmOM4QffnTCC/Fzx48\nAlbtHbtdSVRzqE7uQG3uMHy2zD7gIpm+SJuZ79u7I3XMaXoXJF/HtMVckyI9xOdY\nzUYNEKqJEaSSZJzM9dSztfwTf43yvXcarG5HsS6oYr2ZtVjauGcia5hVewhsM8iO\n6oOkC3xyAcaDDDN2TIWdniBvpDisZDtxt/nmS37mYTYVGRMw3v25UNM4SIImLFbJ\nLG2s4fBlNC1Y4uR4kAUzGByWFCtemIZJsR0qv/3FhhlXSR4DY7upWmUn1OTwNjjI\n5BR8pgfbAgMBAAECggEAENOFn/8pBlg1wRg8idAZtKj8u9nuxylaXPprrcBiZzSS\n053DvwDQvX14MyrKiVQ1skJqTn1wPxP1yDhft1ITtEQumZTnu0tE/RmhRuyxKxh1\nAoYjUBb3k+PATEh9ONKDp7qqPpvXpUmU0iOCxpFCaH5qKfOlkTRkDG1kfYBbG8hh\nirCy4Pz3cwD62sL5N7x83ed/sVIrrkmQOklNvDI+RC/bCE8vYjZ5BtQ8jqka7t2a\n7dFOXq/Nl0kBan+runh/Fwzv9F6TifFzlfLdkcgDF/M6ViRFuvRNHxJyXRpXe0al\neo0NMSjWMsfwGcLTC7ZqFChkjF7npYbxEVltRuBlqQKBgQDhHCrq4q+FE5oHzqoI\nnABBd1X3ZCtJh3r16Pn7ygE5YrGw9+tt9NAXQr9vWtlBP289cSQVZXkUR46G6ukI\neJFp+RLHHXHvdsSj54uq0lEKMFtVBLBQJB6chuW6GkFa1kFdGubW9d5Y4K0rT1aT\nXQ0s9VmPZ/rHeGPKX0SCPn2mJQKBgQDcq0tAYRgqgYefxuhbsy2aAY67cCtCAOj/\n4bzQ8JwDEwBL8858Mm+JdZ2ggjnvRgMw7lK/KO2ctVHGNLmDktvxvRZ/AUXXoM92\nXZ77IgdgpRa55+DHztVRoxJhyIGRtbJYpy0HLURqTjSPW0l9hForqjT3lxB8URm2\nm/aSuYKV/wKBgQCx8xFeMqpreW5W46D4Q1HUbqCveyjY7FdgU7Zhu3MySPmMmr8q\nYc+pw6MPRPLfKGUoXesXWurXBCYAM2zZvG2/Jx0X+AfcM7gIlX6MH8veURGx6I30\nHElylRS/BAhL5XkwP5bhsOT+v0VFKmeXAITs2FrfCWRuEJZaIOtIRlwPXQKBgHOT\nT92PPQ3+O5+GmWp15Rt1V2F6tV1jhqWGgNNaQgwmJpChSHOqItr2/DD2JAvbOo6l\nNDek4xahrQvHz6ZHA+WP6LlqXD88nYxcKolT4FNRBB8ogIWGIhoY8+a9EofTh26B\nWMcagWvAPC0dXddcu7GE+yr2Nw81lucatsFQYkHXAoGAVEXZrnPgYTDTgeR9RODR\nE3gmn98v5bCicM+IwQVa/CneP3yaGWQl8NGo+sTnTcBXKWw+nGOIFFAQur8vjc3u\nyb5/6eGmMXcR+G6ie0YrkpQIhEQ1Ng1E5SGtxjgfTgHeZ9+58Bm6RejLBGDZQhoH\n3r3wF4g8NsB7UXrJbESvVf8=\n-----END PRIVATE KEY-----\n"
  };
};

// Telegram để thông báo hết hàng
const TELEGRAM_BOT_TOKEN = '8576181647:AAGvi2OmMXfSdQqr8z3yVOLwlq1xfMNdWRA';
const TELEGRAM_ADMIN_ID = '8058736254';

// ==========================================
// KHỞI TẠO GOOGLE SHEETS CLIENT
// ==========================================
const getGoogleSheetsClient = async () => {
  const credentials = getServiceAccountCredentials();
  const auth = new google.auth.GoogleAuth({
    credentials: credentials,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  return google.sheets({ version: 'v4', auth });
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
    console.error('[Telegram] Lỗi gửi thông báo:', error);
  }
};

// ==========================================
// 1. TÌM TÊN SHEET CON TỪ PRODUCT ID
// ==========================================
// Sheet "Kho hàng web" có cấu trúc:
// Cột A: ID (1, 2, 3...)
// Cột B: Tên Sản Phẩm
// Cột C: Tên Tab Sheet Thật (VD: "Veo3 Ultra 45")
// Wrapper function - CHỈ DÙNG CONFIG FILE
// Bỏ hoàn toàn việc đọc từ "Kho hàng web" - chỉ dùng product-sheet-config.ts
export const getSheetNameByProductId = async (productId: number): Promise<string | null> => {
  // CHỈ lấy từ config file - không dùng Apps Script hay Service Account
  const configSheetName = getSheetNameFromConfig(productId);
  
  if (configSheetName) {
    console.log(`[Google Sheets] ✓ Lấy từ config file: ProductId ${productId} → "${configSheetName}"`);
    return configSheetName;
  }
  
  // Nếu không có trong config → return null (không fallback)
  console.warn(`[Google Sheets] ⚠ Không tìm thấy sheet cho productId ${productId} trong config file. Vui lòng thêm vào src/data/product-sheet-config.ts`);
  return null;
};

// Service Account method (cũ - KHÔNG DÙNG NỮA, chỉ dùng config file)
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const getSheetNameByProductIdServiceAccount = async (_productId: number): Promise<string | null> => {
  // Hàm này không được dùng nữa - chỉ dùng product-sheet-config.ts
  // Toàn bộ code cũ đã bị xóa vì không dùng "Kho hàng web" nữa
  return null;
};

// ==========================================
// 2. LẤY HÀNG VÀ ĐÁNH DẤU ĐÃ BÁN
// ==========================================
// Sheet sản phẩm (VD: "Veo3 Ultra 45") có cấu trúc:
// Cột A: Sản phẩm/Account (VD: "user@email.com/password")
// Cột B: Tình trạng (CHƯA BÁN / ĐÃ BÁN)
// Cột C: Ngày / Tháng
export const getAndLockAccount = async (productId: number, customerName?: string, orderCode?: string) => {
  try {
    console.log(`\n[Google Sheets] ========================================`);
    console.log(`[Google Sheets] Bắt đầu lấy hàng cho product ID: ${productId}`);
    
    const sheets = await getGoogleSheetsClient();
    
    // Bước 1: Tìm tên sheet chứa sản phẩm
    const targetSheetName = await getSheetNameByProductId(productId);
    
    if (!targetSheetName) {
      console.log(`[Google Sheets] ❌ Không tìm thấy cấu hình sản phẩm`);
      return { 
        success: false, 
        message: `Không tìm thấy cấu hình sản phẩm ID ${productId}. Vui lòng thêm vào src/data/product-sheet-config.ts` 
      };
    }

    console.log(`\n[Google Sheets] Bước 2: Đọc sheet "${targetSheetName}"...`);

    // Bước 2: Đọc dữ liệu từ sheet sản phẩm
    // Cột A = Account, Cột B = Tình trạng, Cột C = Ngày, Cột F = ID Đơn Hàng
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: `'${targetSheetName}'!A:F`,
    });

    const rows = response.data.values;
    if (!rows || rows.length <= 1) {
      console.log(`[Google Sheets] ⚠ Sheet "${targetSheetName}" trống hoặc chỉ có header`);
      await sendTelegramNotification(`🚨 *HẾT HÀNG*\n\n📦 Sản phẩm ID: ${productId}\n📋 Sheet: ${targetSheetName}\n\n⚠️ Kho hàng trống!`);
      return { success: false, message: 'Kho hàng trống' };
    }

    console.log(`[Google Sheets] ✓ Sheet "${targetSheetName}" có ${rows.length} dòng`);
    console.log(`[Google Sheets] Header: ${JSON.stringify(rows[0])}`);

    // Bước 3: Tìm dòng đầu tiên có Cột B = "CHƯA BÁN"
    let foundRowIndex = -1;
    let accountInfo = '';
    let availableCount = 0;

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      const account = (row[0] || '').toString().trim();
      const status = (row[1] || '').toString().trim().toUpperCase();
      
      // Kiểm tra status có phải "CHƯA BÁN" không
      if (status === 'CHƯA BÁN') {
        availableCount++;
        
        // Lấy dòng đầu tiên tìm được
        if (foundRowIndex === -1 && account) {
          foundRowIndex = i + 1; // +1 vì Google Sheet đếm từ 1
          accountInfo = account;
          console.log(`[Google Sheets] ✓ Tìm thấy sản phẩm CHƯA BÁN ở dòng ${foundRowIndex}: "${account.substring(0, 40)}..."`);
        }
      }
    }

    console.log(`[Google Sheets] Tổng sản phẩm CHƯA BÁN: ${availableCount}`);

    if (foundRowIndex === -1) {
      console.log(`[Google Sheets] ❌ Không còn sản phẩm CHƯA BÁN trong sheet "${targetSheetName}"`);
      await sendTelegramNotification(`🚨 *HẾT HÀNG HOÀN TOÀN*\n\n📦 Sản phẩm ID: ${productId}\n📋 Sheet: ${targetSheetName}\n\n⚠️ Vui lòng bổ sung hàng!`);
      return { success: false, message: 'Hết hàng (Out of stock)' };
    }

    // Bước 4: Đánh dấu "ĐÃ BÁN", ghi ngày/tháng vào Cột C và ID đơn hàng vào Cột F
    console.log(`\n[Google Sheets] Bước 3: Đánh dấu dòng ${foundRowIndex} là ĐÃ BÁN...`);
    
    const now = new Date();
    const dateStr = `${now.getDate()}/${now.getMonth() + 1}`; // Format: 4/12
    
    // Cập nhật cột B (Tình trạng) và C (Ngày/Tháng)
    await sheets.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range: `'${targetSheetName}'!B${foundRowIndex}:C${foundRowIndex}`,
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [['ĐÃ BÁN', dateStr]],
      },
    });

    // Cập nhật cột F (ID Đơn Hàng) nếu có orderCode
    if (orderCode) {
      await sheets.spreadsheets.values.update({
        spreadsheetId: SPREADSHEET_ID,
        range: `'${targetSheetName}'!F${foundRowIndex}`,
        valueInputOption: 'USER_ENTERED',
        requestBody: {
          values: [[orderCode]],
        },
      });
      console.log(`[Google Sheets] ✓ Đã cập nhật: B${foundRowIndex}="ĐÃ BÁN", C${foundRowIndex}="${dateStr}", F${foundRowIndex}="${orderCode}"`);
    } else {
      console.log(`[Google Sheets] ✓ Đã cập nhật: B${foundRowIndex}="ĐÃ BÁN", C${foundRowIndex}="${dateStr}"`);
    }

    // Gửi cảnh báo nếu sắp hết hàng
    const remaining = availableCount - 1;
    if (remaining === 0) {
      await sendTelegramNotification(`🚨 *HẾT HÀNG*\n\n📦 Sản phẩm ID: ${productId}\n📋 Sheet: ${targetSheetName}\n\n⚠️ Sản phẩm cuối cùng vừa được bán!`);
    } else if (remaining <= 5) {
      await sendTelegramNotification(`⚠️ *SẮP HẾT HÀNG*\n\n📦 Sản phẩm ID: ${productId}\n📋 Sheet: ${targetSheetName}\n📊 Còn lại: *${remaining}* sản phẩm`);
    }

    console.log(`[Google Sheets] ========================================`);
    console.log(`[Google Sheets] ✅ THÀNH CÔNG! Account: "${accountInfo.substring(0, 40)}..."`);
    console.log(`[Google Sheets] ========================================\n`);

    return { 
      success: true, 
      account: accountInfo,
      remaining: remaining,
      sheetName: targetSheetName
    };

  } catch (error: any) {
    console.error(`[Google Sheets] ❌ LỖI:`, error?.message || error);
    return { success: false, message: 'Lỗi hệ thống khi lấy hàng từ Google Sheets: ' + (error?.message || 'Unknown') };
  }
};

// ==========================================
// 2B. LẤY NHIỀU HÀNG (THEO QUANTITY)
// ==========================================
// Wrapper function - tự động chọn phương thức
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
  // CHỈ DÙNG CONFIG FILE + SERVICE ACCOUNT
  // Bỏ hoàn toàn Apps Script - chỉ dùng product-sheet-config.ts
  return getAndLockMultipleAccountsServiceAccount(productId, quantity, orderCode);
};

// Service Account method (cũ - fallback)
const getAndLockMultipleAccountsServiceAccount = async (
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
    console.log(`\n[Google Sheets] ========================================`);
    console.log(`[Google Sheets] Lấy ${quantity} sản phẩm cho product ID: ${productId}`);
    
    let sheets;
    try {
      sheets = await getGoogleSheetsClient();
    } catch (error: any) {
      console.error(`[Google Sheets] ❌ Lỗi khởi tạo Google Sheets client:`, error.message);
      if (error.message?.includes('Requested entity was not found') || error.message?.includes('PERMISSION_DENIED')) {
        return {
          success: false,
          message: 'Chưa share email Service Account với Google Sheet. Vui lòng xem file HUONG_DAN_SHARE_EMAIL.md'
        };
      }
      throw error;
    }
    
    // Bước 1: Tìm tên sheet chứa sản phẩm
    const targetSheetName = await getSheetNameByProductId(productId);
    
    if (!targetSheetName) {
      console.log(`[Google Sheets] ❌ Không tìm thấy cấu hình sản phẩm`);
      return { 
        success: false, 
        message: `Không tìm thấy cấu hình sản phẩm ID ${productId}. Vui lòng thêm vào src/data/product-sheet-config.ts` 
      };
    }

    console.log(`\n[Google Sheets] Bước 2: Đọc sheet "${targetSheetName}"...`);

    // Bước 2: Đọc dữ liệu từ sheet sản phẩm
    let response;
    try {
      response = await sheets.spreadsheets.values.get({
        spreadsheetId: SPREADSHEET_ID,
        range: `'${targetSheetName}'!A:F`,
      });
    } catch (error: any) {
      console.error(`[Google Sheets] ❌ Lỗi đọc sheet "${targetSheetName}":`, error.message);
      if (error.message?.includes('Requested entity was not found') || error.message?.includes('PERMISSION_DENIED')) {
        return {
          success: false,
          message: 'Chưa share email Service Account với Google Sheet. Vui lòng xem file HUONG_DAN_SHARE_EMAIL.md'
        };
      }
      throw error;
    }

    const rows = response.data.values;
    if (!rows || rows.length <= 1) {
      console.log(`[Google Sheets] ⚠ Sheet "${targetSheetName}" trống hoặc chỉ có header`);
      await sendTelegramNotification(`🚨 *HẾT HÀNG*\n\n📦 Sản phẩm ID: ${productId}\n📋 Sheet: ${targetSheetName}\n\n⚠️ Kho hàng trống!`);
      return { success: false, message: 'Kho hàng trống' };
    }

    console.log(`[Google Sheets] ✓ Sheet "${targetSheetName}" có ${rows.length} dòng`);

    // Bước 3: Tìm tất cả các dòng có Cột B = "CHƯA BÁN" (từ trên xuống dưới)
    const availableRows: Array<{ index: number; account: string }> = [];
    
    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      const account = (row[0] || '').toString().trim();
      const status = (row[1] || '').toString().trim().toUpperCase();
      
      if (status === 'CHƯA BÁN' && account) {
        availableRows.push({
          index: i + 1, // +1 vì Google Sheet đếm từ 1
          account: account
        });
      }
    }

    console.log(`[Google Sheets] Tổng sản phẩm CHƯA BÁN: ${availableRows.length}`);

    if (availableRows.length < quantity) {
      console.log(`[Google Sheets] ❌ Không đủ hàng. Cần ${quantity}, chỉ có ${availableRows.length}`);
      await sendTelegramNotification(`🚨 *KHÔNG ĐỦ HÀNG*\n\n📦 Sản phẩm ID: ${productId}\n📋 Sheet: ${targetSheetName}\n📊 Cần: ${quantity}\n📊 Có: ${availableRows.length}`);
      return { 
        success: false, 
        message: `Không đủ hàng. Cần ${quantity}, chỉ có ${availableRows.length}` 
      };
    }

    // Bước 4: Lấy đủ số lượng từ trên xuống dưới
    const selectedRows = availableRows.slice(0, quantity);
    const accounts: string[] = [];
    const now = new Date();
    const dateStr = `${now.getDate()}/${now.getMonth() + 1}`;

    console.log(`\n[Google Sheets] Bước 4: Đánh dấu ${quantity} sản phẩm là ĐÃ BÁN...`);

    // Cập nhật từng dòng
    for (const row of selectedRows) {
      // Cập nhật cột B (Tình trạng) và C (Ngày/Tháng)
      await sheets.spreadsheets.values.update({
        spreadsheetId: SPREADSHEET_ID,
        range: `'${targetSheetName}'!B${row.index}:C${row.index}`,
        valueInputOption: 'USER_ENTERED',
        requestBody: {
          values: [['ĐÃ BÁN', dateStr]],
        },
      });

      // Cập nhật cột F (ID Đơn Hàng) nếu có orderCode
      if (orderCode) {
        await sheets.spreadsheets.values.update({
          spreadsheetId: SPREADSHEET_ID,
          range: `'${targetSheetName}'!F${row.index}`,
          valueInputOption: 'USER_ENTERED',
          requestBody: {
            values: [[orderCode]],
          },
        });
      }

      accounts.push(row.account);
      console.log(`[Google Sheets] ✓ Đã cập nhật dòng ${row.index}: "${row.account.substring(0, 40)}..."`);
    }

    const remaining = availableRows.length - quantity;

    // Gửi cảnh báo nếu sắp hết hàng
    if (remaining === 0) {
      await sendTelegramNotification(`🚨 *HẾT HÀNG*\n\n📦 Sản phẩm ID: ${productId}\n📋 Sheet: ${targetSheetName}\n\n⚠️ Sản phẩm cuối cùng vừa được bán!`);
    } else if (remaining <= 5) {
      await sendTelegramNotification(`⚠️ *SẮP HẾT HÀNG*\n\n📦 Sản phẩm ID: ${productId}\n📋 Sheet: ${targetSheetName}\n📊 Còn lại: *${remaining}* sản phẩm`);
    }

    console.log(`[Google Sheets] ========================================`);
    console.log(`[Google Sheets] ✅ THÀNH CÔNG! Đã lấy ${quantity} accounts`);
    console.log(`[Google Sheets] ========================================\n`);

    return { 
      success: true, 
      accounts: accounts,
      remaining: remaining,
      sheetName: targetSheetName
    };

  } catch (error: any) {
    console.error(`[Google Sheets] ❌ LỖI:`, error?.message || error);
    return { success: false, message: 'Lỗi hệ thống khi lấy hàng từ Google Sheets: ' + (error?.message || 'Unknown') };
  }
};

// ==========================================
// 3. ĐẾM SỐ LƯỢNG TỒN KHO
// ==========================================
// Wrapper function - CHỈ DÙNG CONFIG FILE + SERVICE ACCOUNT
// Bỏ hoàn toàn Apps Script - chỉ dùng product-sheet-config.ts
export const getInventoryCount = async (productId: number): Promise<number> => {
  // Luôn dùng Service Account với sheet name từ config file
  return getInventoryCountServiceAccount(productId);
};

// Service Account method (cũ - fallback)
const getInventoryCountServiceAccount = async (productId: number): Promise<number> => {
  try {
    let sheets;
    try {
      sheets = await getGoogleSheetsClient();
    } catch (error: any) {
      console.error(`[Google Sheets] ❌ Lỗi khởi tạo client khi đếm hàng:`, error.message);
      return 0;
    }
    
    const targetSheetName = await getSheetNameByProductId(productId);
    if (!targetSheetName) return 0;

    let response;
    try {
      response = await sheets.spreadsheets.values.get({
        spreadsheetId: SPREADSHEET_ID,
        range: `'${targetSheetName}'!A:B`,
      });
    } catch (error: any) {
      console.error(`[Google Sheets] ❌ Lỗi đọc sheet khi đếm hàng:`, error.message);
      return 0;
    }

    const rows = response.data.values;
    if (!rows) return 0;

    let count = 0;
    for (let i = 1; i < rows.length; i++) {
      const account = (rows[i][0] || '').toString().trim(); // Cột A: Account
      const status = (rows[i][1] || '').toString().trim().toUpperCase(); // Cột B: Status
      // CHỈ ĐẾM KHI: Cột A có nội dung VÀ Status = "CHƯA BÁN"
      if (account && status === 'CHƯA BÁN') {
        count++;
      }
    }

    console.log(`[Google Sheets] ✓ Số lượng hàng CHƯA BÁN trong sheet "${targetSheetName}": ${count}`);
    return count;
  } catch (error) {
    console.error('[Google Sheets] Error getting inventory count:', error);
    return 0;
  }
};

// Export aliases
export const getAvailableProduct = getAndLockAccount;
// Đã bỏ getProductMappings - chỉ dùng product-sheet-config.ts
export const getProductMappings = async () => {
  // Không dùng nữa - chỉ đọc từ product-sheet-config.ts
  const { PRODUCT_SHEET_MAPPING } = await import('../data/product-sheet-config');
  return Object.entries(PRODUCT_SHEET_MAPPING).map(([id, sheetName]) => ({
    id: parseInt(id),
    name: '',
    sheetName: sheetName
  }));
};
