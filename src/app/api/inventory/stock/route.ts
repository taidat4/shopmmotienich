// API để lấy số lượng hàng từ Google Sheets
import { NextResponse } from 'next/server';
import { getInventoryCount } from '@/lib/google-sheets';

// Cache trong memory để tránh fetch quá nhiều
const stockCache = new Map<string, { value: number; timestamp: number }>();
const CACHE_TIME = 3000; // Cache 3 giây

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get('productId');
    const forceRefresh = searchParams.get('_t'); // Timestamp để force refresh

    if (!productId) {
      return NextResponse.json({
        success: false,
        message: 'Thiếu productId'
      }, { status: 400 });
    }

    const cacheKey = `stock_${productId}`;
    const now = Date.now();
    
    // Kiểm tra cache (trừ khi có force refresh)
    if (!forceRefresh) {
      const cached = stockCache.get(cacheKey);
      if (cached && (now - cached.timestamp) < CACHE_TIME) {
        console.log(`[Stock API] ✓ Dùng cache cho productId ${productId}: ${cached.value}`);
        return NextResponse.json({
          success: true,
          productId: parseInt(productId),
          stock: cached.value,
          cached: true
        });
      }
    }

    // Fetch từ Google Sheets
    console.log(`[Stock API] Fetching stock cho productId ${productId}...`);
    const count = await getInventoryCount(parseInt(productId));
    
    // Lưu cache
    stockCache.set(cacheKey, {
      value: count,
      timestamp: now
    });
    
    // Cleanup cache cũ (giữ tối đa 100 entries)
    if (stockCache.size > 100) {
      const oldestKey = Array.from(stockCache.entries())
        .sort((a, b) => a[1].timestamp - b[1].timestamp)[0][0];
      stockCache.delete(oldestKey);
    }

    console.log(`[Stock API] ✓ Stock cho productId ${productId}: ${count}`);

    return NextResponse.json({
      success: true,
      productId: parseInt(productId),
      stock: count,
      cached: false
    });
  } catch (error: any) {
    console.error('[Stock API] Error:', error);
    // Không trả về message lỗi kỹ thuật cho user, chỉ log
    return NextResponse.json({
      success: false,
      message: 'Không thể lấy số lượng hàng',
      stock: 0
    }, { status: 500 });
  }
}

