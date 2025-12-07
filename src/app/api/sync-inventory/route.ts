// API để sync inventory từ Google Sheets vào local (chạy 1 lần)
import { NextResponse } from 'next/server';
import { getAndLockMultipleAccounts } from '@/lib/google-sheets';
import { getInventory, saveInventory, addAccountsToInventory } from '@/lib/inventory-local';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { productId, secret } = body;

    // Secret key để bảo vệ API
    if (secret !== 'shop-mmo-sync-2024') {
      return NextResponse.json({ 
        success: false, 
        message: 'Unauthorized' 
      }, { status: 401 });
    }

    if (!productId) {
      return NextResponse.json({ 
        success: false, 
        message: 'Thiếu productId' 
      }, { status: 400 });
    }

    console.log(`[Sync] Bắt đầu sync product ID: ${productId}`);

    // Lấy tất cả accounts từ Google Sheets (giả sử có tối đa 1000)
    // Lưu ý: Chỉ lấy các hàng CHƯA BÁN
    const result = await getAndLockMultipleAccounts(productId, 1000, undefined);
    
    if (result.success && result.accounts && result.accounts.length > 0) {
      // Thêm vào inventory local
      const inventory = getInventory();
      const product = inventory[productId.toString()];
      
      if (product) {
        // Thêm accounts vào cuối danh sách
        product.accounts.push(...result.accounts);
        product.lastSync = new Date().toISOString();
      } else {
        // Tạo mới
        inventory[productId.toString()] = {
          productId: productId,
          productName: `Product ${productId}`,
          sheetName: result.sheetName || '',
          accounts: result.accounts,
          lastSync: new Date().toISOString()
        };
      }
      
      saveInventory(inventory);
      
      return NextResponse.json({
        success: true,
        message: `Đã sync ${result.accounts.length} accounts vào inventory local`,
        count: result.accounts.length
      });
    } else {
      return NextResponse.json({ 
        success: false, 
        message: result.message || 'Không lấy được accounts từ Google Sheets' 
      }, { status: 400 });
    }
  } catch (error: any) {
    console.error('[Sync] Error:', error);
    return NextResponse.json({ 
      success: false, 
      message: error.message || 'Lỗi server' 
    }, { status: 500 });
  }
}

