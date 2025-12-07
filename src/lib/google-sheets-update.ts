// Cập nhật Google Sheets sau khi bán hàng
import { google } from 'googleapis';

const SPREADSHEET_ID = '1ql-kpaWbEZg-Nhqm3U4m5KMHSnTYlHhCh_qx0JrGRnE';

const SERVICE_ACCOUNT_CREDENTIALS = {
  client_email: "ten-gi-do@shop-bot-479114.iam.gserviceaccount.com",
  private_key: "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQDCCtTeYrK5BF+8\n4U6EvHQTCnfzr+943bK3A8S59JCr2hJ6SH8Q6vOgPYUNJzjmOM4QffnTCC/Fzx48\nAlbtHbtdSVRzqE7uQG3uMHy2zD7gIpm+SJuZ79u7I3XMaXoXJF/HtMVckyI9xOdY\nzUYNEKqJEaSSZJzM9dSztfwTf43yvXcarG5HsS6oYr2ZtVjauGcia5hVewhsM8iO\n6oOkC3xyAcaDDDN2TIWdniBvpDisZDtxt/nmS37mYTYVGRMw3v25UNM4SIImLFbJ\nLG2s4fBlNC1Y4uR4kAUzGByWFCtemIZJsR0qv/3FhhlXSR4DY7upWmUn1OTwNjjI\n5BR8pgfbAgMBAAECggEAENOFn/8pBlg1wRg8idAZtKj8u9nuxylaXPprrcBiZzSS\n053DvwDQvX14MyrKiVQ1skJqTn1wPxP1yDhft1ITtEQumZTnu0tE/RmhRuyxKxh1\nAoYjUBb3k+PATEh9ONKDp7qqPpvXpUmU0iOCxpFCaH5qKfOlkTRkDG1kfYBbG8hh\nirCy4Pz3cwD62sL5N7x83ed/sVIrrkmQOklNvDI+RC/bCE8vYjZ5BtQ8jqka7t2a\n7dFOXq/Nl0kBan+runh/Fwzv9F6TifFzlfLdkcgDF/M6ViRFuvRNHxJyXRpXe0al\neo0NMSjWMsfwGcLTC7ZqFChkjF7npYbxEVltRuBlqQKBgQDhHCrq4q+FE5oHzqoI\nnABBd1X3ZCtJh3r16Pn7ygE5YrGw9+tt9NAXQr9vWtlBP289cSQVZXkUR46G6ukI\neJFp+RLHHXHvdsSj54uq0lEKMFtVBLBQJB6chuW6GkFa1kFdGubW9d5Y4K0rT1aT\nXQ0s9VmPZ/rHeGPKX0SCPn2mJQKBgQDcq0tAYRgqgYefxuhbsy2aAY67cCtCAOj/\n4bzQ8JwDEwBL8858Mm+JdZ2ggjnvRgMw7lK/KO2ctVHGNLmDktvxvRZ/AUXXoM92\nXZ77IgdgpRa55+DHztVRoxJhyIGRtbJYpy0HLURqTjSPW0l9hForqjT3lxB8URm2\nm/aSuYKV/wKBgQCx8xFeMqpreW5W46D4Q1HUbqCveyjY7FdgU7Zhu3MySPmMmr8q\nYc+pw6MPRPLfKGUoXesXWurXBCYAM2zZvG2/Jx0X+AfcM7gIlX6MH8veURGx6I30\nHElylRS/BAhL5XkwP5bhsOT+v0VFKmeXAITs2FrfCWRuEJZaIOtIRlwPXQKBgHOT\nT92PPQ3+O5+GmWp15Rt1V2F6tV1jhqWGgNNaQgwmJpChSHOqItr2/DD2JAvbOo6l\nNDek4xahrQvHz6ZHA+WP6LlqXD88nYxcKolT4FNRBB8ogIWGIhoY8+a9EofTh26B\nWMcagWvAPC0dXddcu7GE+yr2Nw81lucatsFQYkHXAoGAVEXZrnPgYTDTgeR9RODR\nE3gmn98v5bCicM+IwQVa/CneP3yaGWQl8NGo+sTnTcBXKWw+nGOIFFAQur8vjc3u\nyb5/6eGmMXcR+G6ie0YrkpQIhEQ1Ng1E5SGtxjgfTgHeZ9+58Bm6RejLBGDZQhoH\n3r3wF4g8NsB7UXrJbESvVf8=\n-----END PRIVATE KEY-----\n"
};

// Khởi tạo Google Sheets client
const getGoogleSheetsClient = async () => {
  const auth = new google.auth.GoogleAuth({
    credentials: SERVICE_ACCOUNT_CREDENTIALS,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  return google.sheets({ version: 'v4', auth });
};

// =====================================================
// CẬP NHẬT GOOGLE SHEET SAU KHI BÁN HÀNG
// =====================================================
// - Cột B: CHƯA BÁN → ĐÃ BÁN
// - Cột C: Ngày/Tháng
// - Cột F: Mã Đơn Hàng
export const updateSheetAfterSale = async (
  sheetName: string,      // Tên sheet (VD: "Veo3 Ultra 45")
  accountEmail: string,   // Email/Account vừa bán
  orderCode: string       // Mã đơn hàng (VD: INV1733316526691)
): Promise<{ success: boolean; message: string }> => {
  console.log(`\n[Sheet Update] ========================================`);
  console.log(`[Sheet Update] Cập nhật trạng thái cho: ${accountEmail.substring(0, 30)}...`);
  console.log(`[Sheet Update] Sheet: ${sheetName}`);
  console.log(`[Sheet Update] Order Code: ${orderCode}`);

  try {
    const sheets = await getGoogleSheetsClient();
    
    // Bước 1: Đọc dữ liệu sheet để tìm dòng chứa account
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: `'${sheetName}'!A:F`,
    });

    const rows = response.data.values;
    if (!rows || rows.length === 0) {
      console.log(`[Sheet Update] ⚠ Sheet trống`);
      return { success: false, message: 'Sheet trống' };
    }

    // Tìm dòng chứa account (so sánh cột A)
    let foundRowIndex = -1;
    for (let i = 1; i < rows.length; i++) {
      const rowAccount = (rows[i][0] || '').toString().trim();
      // So sánh phần đầu của account (email)
      if (rowAccount === accountEmail || accountEmail.startsWith(rowAccount.split('/')[0])) {
        foundRowIndex = i + 1; // +1 vì Google Sheet đếm từ 1
        console.log(`[Sheet Update] ✓ Tìm thấy ở dòng ${foundRowIndex}`);
        break;
      }
    }

    if (foundRowIndex === -1) {
      console.log(`[Sheet Update] ⚠ Không tìm thấy account trong sheet`);
      return { success: false, message: 'Không tìm thấy account trong sheet' };
    }

    // Bước 2: Cập nhật cột B (Tình trạng), C (Ngày), F (Mã đơn hàng)
    const now = new Date();
    const dateStr = `${now.getDate()}/${now.getMonth() + 1}`;

    // Cập nhật cột B và C
    await sheets.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range: `'${sheetName}'!B${foundRowIndex}:C${foundRowIndex}`,
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [['ĐÃ BÁN', dateStr]],
      },
    });

    // Cập nhật cột F (Mã đơn hàng)
    await sheets.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range: `'${sheetName}'!F${foundRowIndex}`,
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [[orderCode]],
      },
    });

    console.log(`[Sheet Update] ✅ Đã cập nhật:`);
    console.log(`[Sheet Update]   - B${foundRowIndex} = "ĐÃ BÁN"`);
    console.log(`[Sheet Update]   - C${foundRowIndex} = "${dateStr}"`);
    console.log(`[Sheet Update]   - F${foundRowIndex} = "${orderCode}"`);
    console.log(`[Sheet Update] ========================================\n`);

    return { success: true, message: 'Đã cập nhật Google Sheet' };

  } catch (error: any) {
    console.error(`[Sheet Update] ❌ Lỗi:`, error?.message || error);
    return { success: false, message: error?.message || 'Lỗi cập nhật Sheet' };
  }
};

// Lấy tên sheet từ product ID
export const getSheetNameFromMapping = async (productId: number): Promise<string | null> => {
  try {
    const sheets = await getGoogleSheetsClient();
    
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: `'Kho hàng web'!A:C`,
    });

    const rows = response.data.values;
    if (!rows) return null;

    for (let i = 1; i < rows.length; i++) {
      if (rows[i][0]?.toString() === productId.toString()) {
        return rows[i][2] || null; // Cột C = Tên sheet
      }
    }
    return null;
  } catch (error) {
    console.error('[Sheet Update] Lỗi lấy mapping:', error);
    return null;
  }
};
















