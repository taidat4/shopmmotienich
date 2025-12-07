// API test inventory - kiểm tra kho hàng
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const inventoryFilePath = path.join(process.cwd(), 'src/data/inventory.json');

const getInventory = () => {
  try {
    if (fs.existsSync(inventoryFilePath)) {
      const fileData = fs.readFileSync(inventoryFilePath, 'utf8');
      return JSON.parse(fileData);
    }
  } catch (error) {
    console.error('Error reading inventory:', error);
  }
  return {};
};

export async function GET(req: Request) {
  try {
    const inventory = getInventory();
    
    // Tạo báo cáo chi tiết
    const report = {
      status: 'OK',
      timestamp: new Date().toISOString(),
      totalProducts: Object.keys(inventory).length,
      products: [] as any[]
    };

    for (const [id, product] of Object.entries(inventory)) {
      const p = product as any;
      report.products.push({
        productId: id,
        productName: p.productName,
        availableAccounts: p.accounts?.length || 0,
        accounts: p.accounts || [],
        lastSync: p.lastSync,
        lastUpdated: p.lastUpdated
      });
    }

    // Thống kê
    const totalAccounts = report.products.reduce((sum, p) => sum + p.availableAccounts, 0);
    const lowStockProducts = report.products.filter(p => p.availableAccounts > 0 && p.availableAccounts <= 5);
    const outOfStockProducts = report.products.filter(p => p.availableAccounts === 0);

    return NextResponse.json({
      success: true,
      report,
      summary: {
        totalProducts: report.totalProducts,
        totalAccounts,
        lowStock: lowStockProducts.length,
        outOfStock: outOfStockProducts.length
      },
      warnings: [
        ...lowStockProducts.map(p => `⚠️ ${p.productName} (ID: ${p.productId}) còn ${p.availableAccounts} sản phẩm`),
        ...outOfStockProducts.map(p => `❌ ${p.productName} (ID: ${p.productId}) đã hết hàng`)
      ]
    });

  } catch (error) {
    console.error('Error testing inventory:', error);
    return NextResponse.json({ 
      success: false, 
      error: String(error)
    }, { status: 500 });
  }
}


















