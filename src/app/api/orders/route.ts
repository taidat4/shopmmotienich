import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const invoicesFilePath = path.join(process.cwd(), 'src/data/invoices.json');
const ordersFilePath = path.join(process.cwd(), 'src/data/orders.json');

const getInvoices = () => {
  try {
    if (fs.existsSync(invoicesFilePath)) {
      const data = fs.readFileSync(invoicesFilePath, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error reading invoices:', error);
  }
  return [];
};

const getOrders = () => {
  try {
    if (fs.existsSync(ordersFilePath)) {
      const data = fs.readFileSync(ordersFilePath, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error reading orders:', error);
  }
  return [];
};

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const username = searchParams.get('username');

    if (!username) {
      return NextResponse.json({ 
        success: false, 
        message: 'Thiếu username' 
      }, { status: 400 });
    }

    // Lấy các đơn hàng mua sản phẩm đã thanh toán
    const invoices = getInvoices();
    const orders = getOrders();

    // Lọc các hóa đơn mua hàng của user
    const userOrders = invoices
      .filter((inv: any) => 
        inv.username === username && 
        inv.type === 'PRODUCT_PURCHASE' && 
        inv.status === 'PAID'
      )
      .map((inv: any) => {
        // Tìm thông tin tài khoản từ orders.json
        const orderDetail = orders.find((o: any) => o.invoiceId === inv.id);
        
        return {
          id: inv.id,
          code: inv.code,
          productName: inv.productName,
          productId: inv.productId,
          duration: inv.duration,
          plan: inv.plan,
          quantity: inv.quantity,
          unitPrice: inv.amount / (inv.quantity || 1),
          totalPrice: inv.amount,
          discount: 0,
          refund: 0,
          status: 'Hoàn thành',
          paidAt: inv.paidAt,
          createdAt: inv.createdAt,
          // Thông tin tài khoản
          accounts: orderDetail?.accounts || []
        };
      })
      .sort((a: any, b: any) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime());

    return NextResponse.json({
      success: true,
      orders: userOrders
    });

  } catch (error) {
    console.error('Error getting orders:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Lỗi server' 
    }, { status: 500 });
  }
}





















