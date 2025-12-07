// app/api/invoice/list/route.ts
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const invoicesFilePath = path.join(process.cwd(), 'src/data/invoices.json');

// Hàm đọc invoices từ file
const getInvoices = () => {
  try {
    const fileData = fs.readFileSync(invoicesFilePath, 'utf8');
    return JSON.parse(fileData);
  } catch (error) {
    return [];
  }
};

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const username = searchParams.get('username');

    if (!username) {
      return NextResponse.json({ 
        success: false, 
        message: 'Thiếu thông tin username' 
      }, { status: 400 });
    }

    const invoices = getInvoices();
    const now = new Date();
    let hasChanges = false;
    
    // Cập nhật trạng thái hết hạn cho các invoice PENDING
    invoices.forEach((inv: any) => {
      if (inv.status === 'PENDING') {
        const expiresAt = new Date(inv.expiresAt);
        if (now > expiresAt) {
          inv.status = 'EXPIRED';
          hasChanges = true;
        }
      }
    });
    
    // Lưu lại nếu có thay đổi
    if (hasChanges) {
      fs.writeFileSync(invoicesFilePath, JSON.stringify(invoices, null, 2));
    }
    
    // Lọc invoices theo username và sắp xếp theo thời gian tạo (mới nhất trước)
    const userInvoices = invoices
      .filter((inv: any) => inv.username === username)
      .map((inv: any) => {
        const status = inv.status;

        // Format thời gian
        const createdAt = new Date(inv.createdAt);
        const timeFormatted = createdAt.toLocaleString('vi-VN', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });

        return {
          id: inv.id,
          code: inv.code,
          transactionCode: inv.code,
          paymentMethod: inv.paymentMethod || 'Ngân hàng',
          quantity: inv.quantity || 1,
          amount: inv.amount,
          payment: `${inv.amount.toLocaleString('vi-VN')} ₫`,
          status: status === 'PAID' ? 'Đã thanh toán' : 
                  status === 'EXPIRED' ? 'Đã hết hạn' : 
                  'Chờ thanh toán',
          statusRaw: status,
          time: timeFormatted,
          createdAt: inv.createdAt,
          expiresAt: inv.expiresAt,
          paidAt: inv.paidAt || null,
          content: inv.content,
          accountNumber: inv.accountNumber,
          accountName: inv.accountName,
          // Thông tin sản phẩm
          type: inv.type || 'DEPOSIT',
          productName: inv.productName || null,
          productId: inv.productId || null,
          duration: inv.duration || null,
          plan: inv.plan || null
        };
      })
      .sort((a: any, b: any) => {
        // Sắp xếp mới nhất trước
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });

    return NextResponse.json({
      success: true,
      invoices: userInvoices
    });

  } catch (error) {
    console.error('Error fetching invoices:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Lỗi server' 
    }, { status: 500 });
  }
}

