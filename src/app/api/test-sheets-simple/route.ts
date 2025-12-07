// API test đơn giản để debug Google Sheets
import { NextResponse } from 'next/server';
import { google } from 'googleapis';
import fs from 'fs';
import path from 'path';

const SPREADSHEET_ID = '1ql-kpaWbEZg-Nhqm3U4m5KMHSnTYIHhCh_qx0JrGRnE';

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
    console.error('[Test] Lỗi đọc credentials file:', error);
  }
  
  return {
    client_email: "ten-gi-do@shop-bot-479114.iam.gserviceaccount.com",
    private_key: "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQDCCtTeYrK5BF+8\n4U6EvHQTCnfzr+943bK3A8S59JCr2hJ6SH8Q6vOgPYUNJzjmOM4QffnTCC/Fzx48\nAlbtHbtdSVRzqE7uQG3uMHy2zD7gIpm+SJuZ79u7I3XMaXoXJF/HtMVckyI9xOdY\nzUYNEKqJEaSSZJzM9dSztfwTf43yvXcarG5HsS6oYr2ZtVjauGcia5hVewhsM8iO\n6oOkC3xyAcaDDDN2TIWdniBvpDisZDtxt/nmS37mYTYVGRMw3v25UNM4SIImLFbJ\nLG2s4fBlNC1Y4uR4kAUzGByWFCtemIZJsR0qv/3FhhlXSR4DY7upWmUn1OTwNjjI\n5BR8pgfbAgMBAAECggEAENOFn/8pBlg1wRg8idAZtKj8u9nuxylaXPprrcBiZzSS\n053DvwDQvX14MyrKiVQ1skJqTn1wPxP1yDhft1ITtEQumZTnu0tE/RmhRuyxKxh1\nAoYjUBb3k+PATEh9ONKDp7qqPpvXpUmU0iOCxpFCaH5qKfOlkTRkDG1kfYBbG8hh\nirCy4Pz3cwD62sL5N7x83ed/sVIrrkmQOklNvDI+RC/bCE8vYjZ5BtQ8jqka7t2a\n7dFOXq/Nl0kBan+runh/Fwzv9F6TifFzlfLdkcgDF/M6ViRFuvRNHxJyXRpXe0al\neo0NMSjWMsfwGcLTC7ZqFChkjF7npYbxEVltRuBlqQKBgQDhHCrq4q+FE5oHzqoI\nnABBd1X3ZCtJh3r16Pn7ygE5YrGw9+tt9NAXQr9vWtlBP289cSQVZXkUR46G6ukI\neJFp+RLHHXHvdsSj54uq0lEKMFtVBLBQJB6chuW6GkFa1kFdGubW9d5Y4K0rT1aT\nXQ0s9VmPZ/rHeGPKX0SCPn2mJQKBgQDcq0tAYRgqgYefxuhbsy2aAY67cCtCAOj/\n4bzQ8JwDEwBL8858Mm+JdZ2ggjnvRgMw7lK/KO2ctVHGNLmDktvxvRZ/AUXXoM92\nXZ77IgdgpRa55+DHztVRoxJhyIGRtbJYpy0HLURqTjSPW0l9hForqjT3lxB8URm2\nm/aSuYKV/wKBgQCx8xFeMqpreW5W46D4Q1HUbqCveyjY7FdgU7Zhu3MySPmMmr8q\nYc+pw6MPRPLfKGUoXesXWurXBCYAM2zZvG2/Jx0X+AfcM7gIlX6MH8veURGx6I30\nHElylRS/BAhL5XkwP5bhsOT+v0VFKmeXAITs2FrfCWRuEJZaIOtIRlwPXQKBgHOT\nT92PPQ3+O5+GmWp15Rt1V2F6tV1jhqWGgNNaQgwmJpChSHOqItr2/DD2JAvbOo6l\nNDek4xahrQvHz6ZHA+WP6LlqXD88nYxcKolT4FNRBB8ogIWGIhoY8+a9EofTh26B\nWMcagWvAPC0dXddcu7GE+yr2Nw81lucatsFQYkHXAoGAVEXZrnPgYTDTgeR9RODR\nE3gmn98v5bCicM+IwQVa/CneP3yaGWQl8NGo+sTnTcBXKWw+nGOIFFAQur8vjc3u\nyb5/6eGmMXcR+G6ie0YrkpQIhEQ1Ng1E5SGtxjgfTgHeZ9+58Bm6RejLBGDZQhoH\n3r3wF4g8NsB7UXrJbESvVf8=\n-----END PRIVATE KEY-----\n"
  };
};

export async function GET(req: Request) {
  const result: any = {
    timestamp: new Date().toISOString(),
    spreadsheetId: SPREADSHEET_ID,
    serviceAccountEmail: getServiceAccountCredentials().client_email,
    steps: []
  };

  try {
    // Step 1: Khởi tạo client
    result.steps.push({ step: 1, name: 'Khởi tạo Google Auth', status: 'running' });
    const credentials = getServiceAccountCredentials();
    const auth = new google.auth.GoogleAuth({
      credentials: credentials,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });
    const sheets = google.sheets({ version: 'v4', auth });
    result.steps[result.steps.length - 1].status = 'success';

    // Step 2: Test truy cập Spreadsheet
    result.steps.push({ step: 2, name: 'Truy cập Spreadsheet', status: 'running' });
    try {
      const spreadsheet = await sheets.spreadsheets.get({
        spreadsheetId: SPREADSHEET_ID,
      });
      result.spreadsheetTitle = spreadsheet.data.title;
      result.allSheets = spreadsheet.data.sheets?.map(s => ({
        title: s.properties?.title,
        sheetId: s.properties?.sheetId
      })) || [];
      result.steps[result.steps.length - 1].status = 'success';
      result.steps[result.steps.length - 1].message = `Tìm thấy ${result.allSheets.length} sheets`;
    } catch (error: any) {
      result.steps[result.steps.length - 1].status = 'error';
      result.steps[result.steps.length - 1].error = error.message;
      result.steps[result.steps.length - 1].message = 'Chưa share email Service Account với Google Sheet';
      return NextResponse.json(result, { status: 200 });
    }

    // Step 3: Đọc sheet "Kho hàng web"
    result.steps.push({ step: 3, name: 'Đọc sheet "Kho hàng web"', status: 'running' });
    try {
      const response = await sheets.spreadsheets.values.get({
        spreadsheetId: SPREADSHEET_ID,
        range: 'Kho hàng web!A:C',
      });
      const rows = response.data.values || [];
      result.steps[result.steps.length - 1].status = 'success';
      result.steps[result.steps.length - 1].message = `Đọc được ${rows.length} dòng`;
      result.sampleRows = rows.slice(0, 5);
    } catch (error: any) {
      result.steps[result.steps.length - 1].status = 'error';
      result.steps[result.steps.length - 1].error = error.message;
    }

    result.success = result.steps.every(s => s.status === 'success');
    return NextResponse.json(result, { status: 200 });

  } catch (error: any) {
    result.success = false;
    result.error = error.message;
    return NextResponse.json(result, { status: 500 });
  }
}

