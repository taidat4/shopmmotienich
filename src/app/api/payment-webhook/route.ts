// app/api/payment-webhook/route.ts
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { addNotification } from '@/lib/notifications';

const invoicesFilePath = path.join(process.cwd(), 'src/data/invoices.json');
const usersFilePath = path.join(process.cwd(), 'src/data/users.json');

// Hàm đọc invoices từ file
const getInvoices = () => {
  try {
    const fileData = fs.readFileSync(invoicesFilePath, 'utf8');
    return JSON.parse(fileData);
  } catch (error) {
    return [];
  }
};

// Hàm ghi invoices vào file
const saveInvoices = (invoices: any[]) => {
  fs.writeFileSync(invoicesFilePath, JSON.stringify(invoices, null, 2));
};

// Hàm đọc users từ file
const getUsers = () => {
  try {
    const fileData = fs.readFileSync(usersFilePath, 'utf8');
    return JSON.parse(fileData);
  } catch (error) {
    return [];
  }
};

// Hàm ghi users vào file
const saveUsers = (users: any[]) => {
  fs.writeFileSync(usersFilePath, JSON.stringify(users, null, 2));
};

// API KEY bảo mật (lấy từ Sepay dashboard)
// Ưu tiên lấy từ biến môi trường, nếu không có thì dùng giá trị mặc định
const SECRET_API_KEY = process.env.SEPAY_API_KEY || process.env.SEPAY_API_TOKEN || "MQR22ZNP1W9UR38Y5FLMHYWAYMQE4QP8OEGJB3TSKXGZCGUIEAJHDTIIXTFHZKJR";

export async function POST(req: Request) {
  try {
    // Nhận dữ liệu từ Sepay
    const body = await req.json();
    
    // Kiểm tra bảo mật API key từ Sepay
    // Sepay có thể gửi API key qua header hoặc trong body
    const apiKey = req.headers.get('Authorization')?.replace('Bearer ', '') 
      || req.headers.get('X-API-Key')
      || req.headers.get('X-SePay-API-Key')
      || body.apiKey
      || body.secret;
    
    if (SECRET_API_KEY && apiKey && apiKey !== SECRET_API_KEY) {
      console.log('Unauthorized webhook attempt - Invalid API key');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Format dữ liệu từ Sepay có thể khác nhau, cần xử lý linh hoạt
    // Format 1: { amount: 50000, description: "NAPTIEN INV1234567890", ... }
    // Format 2: { amount: 50000, content: "NAPTIEN INV1234567890", ... }
    // Format 3: { amount: 50000, note: "NAPTIEN INV1234567890", ... }
    const amount = body.amount || body.money || body.value;
    const content = body.content || body.description || body.note || body.transferContent || '';
    const bank = body.bank || body.bankCode || 'MB';
    const transactionId = body.transactionId || body.id || body.txnId || Date.now().toString();
    const accountNumber = body.accountNumber || body.receiverAccount;
    
    if (!amount || !content) {
      console.log('Missing required fields:', { amount, content, body });
      return NextResponse.json({ error: 'Thiếu thông tin amount hoặc content' }, { status: 400 });
    }

    // Phân tích nội dung để tìm mã hoá đơn
    // Format: "NAPTIEN INV1234567890" hoặc "NAPTIEN INV1764419455472"
    const match = content.match(/NAPTIEN\s+(INV\d+)/i);
    
    if (!match) {
      return NextResponse.json({ error: 'Sai cú pháp nạp tiền' }, { status: 400 });
    }

    const invoiceCode = match[1]; // Lấy được "INV1234567890"

    // Tìm hoá đơn trong database
    const invoices = getInvoices();
    const invoice = invoices.find((inv: any) => inv.code === invoiceCode && inv.status === 'PENDING');

    if (!invoice) {
      return NextResponse.json({ error: 'Không tìm thấy hoá đơn hoặc đã được xử lý' }, { status: 404 });
    }

    // Kiểm tra số tiền có khớp không (cho phép sai lệch nhỏ)
    const amountDiff = Math.abs(parseInt(amount) - invoice.amount);
    if (amountDiff > 1000) { // Cho phép sai lệch 1000đ
      return NextResponse.json({ error: 'Số tiền không khớp với hoá đơn' }, { status: 400 });
    }

    // Kiểm tra hoá đơn còn hạn không
    const now = new Date();
    const expiresAt = new Date(invoice.expiresAt);
    if (now > expiresAt) {
      return NextResponse.json({ error: 'Hoá đơn đã hết hạn' }, { status: 400 });
    }

    // Tìm user từ invoice
    const users = getUsers();
    const user = users.find((u: any) => u.username === invoice.username);

    if (!user) {
      return NextResponse.json({ error: 'User không tồn tại' }, { status: 404 });
    }

    // Cập nhật số dư user (nếu có field balance)
    if (!user.balance) {
      user.balance = 0;
    }
    if (!user.totalDeposit) {
      user.totalDeposit = 0;
    }
    const depositAmount = parseInt(amount);
    const previousBalance = user.balance || 0;
    user.balance = previousBalance + depositAmount;
    user.totalDeposit = (user.totalDeposit || 0) + depositAmount;
    
    // Cập nhật trạng thái hoá đơn
    invoice.status = 'PAID';
    invoice.paidAt = new Date().toISOString();
    invoice.transactionId = transactionId;
    invoice.bank = bank;
    invoice.accountNumber = accountNumber || invoice.accountNumber;

    // Lưu lại
    saveUsers(users);
    saveInvoices(invoices);

    // Ghi log biến động số dư
    try {
      const balanceHistoryPath = path.join(process.cwd(), 'src/data/balance-history.json');
      let balanceHistory = [];
      try {
        if (fs.existsSync(balanceHistoryPath)) {
          const fileData = fs.readFileSync(balanceHistoryPath, 'utf8');
          balanceHistory = JSON.parse(fileData);
        }
      } catch (e) {
        balanceHistory = [];
      }
      
      balanceHistory.push({
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        username: user.username,
        previousAmount: previousBalance,
        changedAmount: depositAmount,
        currentAmount: user.balance,
        timestamp: new Date().toISOString(),
        content: `Nạp tiền thành công - Hóa đơn #${invoice.code}`,
        type: 'deposit'
      });
      
      const dir = path.dirname(balanceHistoryPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(balanceHistoryPath, JSON.stringify(balanceHistory, null, 2));
    } catch (logError) {
      console.error('Error logging balance history:', logError);
    }

    // Thêm thông báo nạp tiền thành công
    try {
      addNotification(
        user.username, 
        'success', 
        'Nạp tiền thành công', 
        `Bạn đã nạp ${depositAmount.toLocaleString()}đ vào tài khoản`
      );
    } catch (e) {
      console.error('Error adding notification:', e);
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Đã cộng tiền thành công',
      invoice: invoice,
      user: { username: user.username, balance: user.balance }
    });

  } catch (error) {
    console.error('Error processing payment:', error);
    return NextResponse.json({ error: 'Lỗi hệ thống' }, { status: 500 });
  }
}
