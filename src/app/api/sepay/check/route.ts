import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// TOKEN CỦA BẠN - Ưu tiên lấy từ biến môi trường, nếu không có thì dùng giá trị mặc định
const SEPAY_API_TOKEN = process.env.SEPAY_API_TOKEN || "MQR22ZNP1W9UR38Y5FLMHYWAYMQE4QP8OEGJB3TSKXGZCGUIEAJHDTIIXTFHZKJR";
const SEPAY_API_URL = "https://my.sepay.vn/userapi/transactions/list";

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

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const amount = searchParams.get('amount');
    const content = searchParams.get('content');

    if (!amount || !content) {
      return NextResponse.json({ success: false, message: 'Thiếu thông tin' });
    }

    // Gọi lên SePay để lấy danh sách giao dịch mới nhất
    const res = await fetch(SEPAY_API_URL, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${SEPAY_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });

    const data = await res.json();

    if (!data.status || !data.transactions) {
      return NextResponse.json({ success: false, message: 'Lỗi kết nối SePay' });
    }

    // Tìm xem có giao dịch nào khớp với Số tiền + Nội dung không
    const transaction = data.transactions.find((t: any) => {
      // So sánh số tiền (Chấp nhận sai số nhỏ nếu cần, ở đây tôi để chính xác)
      const isAmountMatch = parseFloat(t.amount_in) >= parseFloat(amount);
      // So sánh nội dung (Chứa từ khóa là được)
      const isContentMatch = t.transaction_content.includes(content);
      
      return isAmountMatch && isContentMatch;
    });

    if (transaction) {
      // PHÁT HIỆN THANH TOÁN - CẦN CỘNG TIỀN VÀO USER
      // Parse invoice code từ content: "NAPTIEN INV1764423802428"
      const match = content.match(/NAPTIEN\s+(INV\d+)/i);
      
      if (match) {
        const invoiceCode = match[1];
        
        // Tìm invoice trong database
        const invoices = getInvoices();
        const invoice = invoices.find((inv: any) => inv.code === invoiceCode && inv.status === 'PENDING');
        
        if (invoice) {
          // Kiểm tra số tiền có khớp không (cho phép sai lệch nhỏ)
          const amountDiff = Math.abs(parseFloat(transaction.amount_in) - invoice.amount);
          if (amountDiff <= 1000) { // Cho phép sai lệch 1000đ
            // Kiểm tra hoá đơn còn hạn không
            const now = new Date();
            const expiresAt = new Date(invoice.expiresAt);
            if (now <= expiresAt) {
              // Tìm user từ invoice
              const users = getUsers();
              const user = users.find((u: any) => u.username === invoice.username);
              
              if (user) {
                // Cộng tiền vào user balance
                if (!user.balance) {
                  user.balance = 0;
                }
                if (!user.totalDeposit) {
                  user.totalDeposit = 0;
                }
                const previousBalance = user.balance || 0;
                user.balance = previousBalance + invoice.amount;
                user.totalDeposit = (user.totalDeposit || 0) + invoice.amount;
                
                // Cập nhật trạng thái hoá đơn
                invoice.status = 'PAID';
                invoice.paidAt = new Date().toISOString();
                invoice.transactionId = transaction.id || transaction.transaction_id || Date.now().toString();
                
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
                    changedAmount: invoice.amount,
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
                
                return NextResponse.json({ 
                  success: true, 
                  paid: true, 
                  message: 'Thanh toán thành công và đã cộng tiền',
                  balance: user.balance
                });
              }
            }
          }
        }
      }
      
      // Nếu không tìm thấy invoice hoặc đã xử lý rồi, vẫn trả về paid: true
      return NextResponse.json({ 
        success: true, 
        paid: true, 
        message: 'Thanh toán thành công' 
      });
    }

    return NextResponse.json({ success: true, paid: false });

  } catch (error) {
    console.error('Error checking payment:', error);
    return NextResponse.json({ success: false, error: 'Lỗi Server' }, { status: 500 });
  }
}

