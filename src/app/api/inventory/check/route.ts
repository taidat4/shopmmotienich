// API kiểm tra tồn kho từ inventory file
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
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get('productId');
    
    const inventory = getInventory();

    if (!productId) {
      // Trả về tất cả sản phẩm
      const summary = Object.entries(inventory).map(([id, product]: [string, any]) => ({
        productId: id,
        productName: product.productName,
        stock: product.accounts?.length || 0,
        available: (product.accounts?.length || 0) > 0,
        lastSync: product.lastSync,
        lastUpdated: product.lastUpdated
      }));
      
      return NextResponse.json({
        success: true,
        inventory: summary,
        totalProducts: summary.length,
        totalStock: summary.reduce((sum, p) => sum + p.stock, 0)
      });
    }

    // Kiểm tra tồn kho cho một sản phẩm cụ thể
    const product = inventory[productId];
    
    if (!product) {
      return NextResponse.json({
        success: true,
        productId: productId,
        stock: 0,
        available: false,
        message: 'Sản phẩm không có trong kho'
      });
    }
    
    const stock = product.accounts?.length || 0;
    
    return NextResponse.json({
      success: true,
      productId: productId,
      productName: product.productName,
      stock,
      available: stock > 0,
      lastSync: product.lastSync,
      lastUpdated: product.lastUpdated
    });

  } catch (error) {
    console.error('Error checking inventory:', error);
    return NextResponse.json({
      success: false,
      message: 'Lỗi đọc inventory file',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}




