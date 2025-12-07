// API thêm sản phẩm vào inventory
// Bot Telegram hoặc admin có thể gọi API này để thêm hàng
import { NextResponse } from 'next/server';
import { addAccountsToInventory, getInventory } from '@/lib/inventory-local';

// Secret key để bảo vệ API (đổi thành key bí mật của bạn)
const API_SECRET = 'shop-mmo-secret-key-2024';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { secret, productId, productName, sheetName, accounts } = body;

    // Kiểm tra secret key
    if (secret !== API_SECRET) {
      return NextResponse.json({ 
        success: false, 
        message: 'Unauthorized - Invalid secret key' 
      }, { status: 401 });
    }

    // Validate input
    if (!productId || !accounts || !Array.isArray(accounts)) {
      return NextResponse.json({ 
        success: false, 
        message: 'Missing required fields: productId, accounts (array)' 
      }, { status: 400 });
    }

    // Thêm accounts vào inventory
    const result = addAccountsToInventory(
      productId,
      productName || `Product ${productId}`,
      sheetName || '',
      accounts
    );

    // Lấy thông tin inventory sau khi thêm
    const inventory = getInventory();
    const product = inventory[productId.toString()];

    return NextResponse.json({
      success: true,
      message: result.message,
      currentStock: product?.accounts?.length || 0
    });

  } catch (error) {
    console.error('[Inventory API] Error:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Server error' 
    }, { status: 500 });
  }
}

// GET: Xem inventory hiện tại
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const secret = searchParams.get('secret');

    // Kiểm tra secret key
    if (secret !== API_SECRET) {
      return NextResponse.json({ 
        success: false, 
        message: 'Unauthorized - Invalid secret key' 
      }, { status: 401 });
    }

    const inventory = getInventory();
    
    // Tạo summary
    const summary = Object.entries(inventory).map(([id, product]: [string, any]) => ({
      id,
      name: product.productName,
      stock: product.accounts?.length || 0,
      lastSync: product.lastSync
    }));

    return NextResponse.json({
      success: true,
      summary,
      totalProducts: summary.length,
      totalStock: summary.reduce((acc, p) => acc + p.stock, 0)
    });

  } catch (error) {
    console.error('[Inventory API] Error:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Server error' 
    }, { status: 500 });
  }
}
















