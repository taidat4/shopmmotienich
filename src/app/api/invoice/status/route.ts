// app/api/invoice/status/route.ts
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const invoicesFilePath = path.join(process.cwd(), 'src/data/invoices.json');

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
    const invoiceCode = searchParams.get('code');

    if (!invoiceCode) {
      return NextResponse.json({ 
        success: false, 
        message: 'Thiếu mã hoá đơn' 
      }, { status: 400 });
    }

    const invoices = getInvoices();
    const invoice = invoices.find((inv: any) => inv.code === invoiceCode);

    if (!invoice) {
      return NextResponse.json({ 
        success: false, 
        message: 'Không tìm thấy hoá đơn' 
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      invoice: {
        code: invoice.code,
        status: invoice.status,
        amount: invoice.amount,
        content: invoice.content,
        productName: invoice.productName || null,
        productId: invoice.productId || null,
        duration: invoice.duration || null,
        plan: invoice.plan || null,
        quantity: invoice.quantity || 1,
        type: invoice.type || 'DEPOSIT',
        paidAt: invoice.paidAt || null,
        createdAt: invoice.createdAt,
        expiresAt: invoice.expiresAt,
      }
    });

  } catch (error) {
    console.error('Error checking invoice status:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Lỗi server' 
    }, { status: 500 });
  }
}




