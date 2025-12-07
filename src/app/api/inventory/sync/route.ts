// API để Bot Telegram sync kho hàng sang Web
// Bot sẽ gọi API này để cập nhật danh sách sản phẩm có sẵn

import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const inventoryFilePath = path.join(process.cwd(), 'src/data/inventory.json');

// Secret key để xác thực từ Bot Telegram
const SYNC_SECRET = process.env.INVENTORY_SYNC_SECRET || 'shop-mmo-sync-2024';

// Đọc inventory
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

// Lưu inventory
const saveInventory = (inventory: any) => {
  fs.writeFileSync(inventoryFilePath, JSON.stringify(inventory, null, 2));
};

// POST: Bot Telegram đẩy danh sách sản phẩm có sẵn
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { secret, productId, productName, accounts, action } = body;

    // Xác thực secret key
    if (secret !== SYNC_SECRET) {
      return NextResponse.json({ 
        success: false, 
        message: 'Unauthorized' 
      }, { status: 401 });
    }

    const inventory = getInventory();

    if (action === 'sync_all') {
      // Sync toàn bộ kho hàng
      // body.products = [{ productId, productName, accounts: ['acc1', 'acc2', ...] }]
      const { products } = body;
      
      if (!Array.isArray(products)) {
        return NextResponse.json({ 
          success: false, 
          message: 'products phải là array' 
        }, { status: 400 });
      }

      // Cập nhật từng sản phẩm
      for (const product of products) {
        inventory[product.productId] = {
          productId: product.productId,
          productName: product.productName,
          accounts: product.accounts || [],
          lastSync: new Date().toISOString()
        };
      }

      saveInventory(inventory);
      
      return NextResponse.json({
        success: true,
        message: `Đã sync ${products.length} sản phẩm`,
        totalProducts: Object.keys(inventory).length
      });
    }

    if (action === 'add') {
      // Thêm account vào sản phẩm cụ thể
      if (!productId || !accounts || !Array.isArray(accounts)) {
        return NextResponse.json({ 
          success: false, 
          message: 'Thiếu productId hoặc accounts' 
        }, { status: 400 });
      }

      if (!inventory[productId]) {
        inventory[productId] = {
          productId,
          productName: productName || `Sản phẩm ${productId}`,
          accounts: [],
          lastSync: new Date().toISOString()
        };
      }

      // Thêm accounts mới (không trùng)
      const existingAccounts = new Set(inventory[productId].accounts);
      accounts.forEach((acc: string) => existingAccounts.add(acc));
      inventory[productId].accounts = Array.from(existingAccounts);
      inventory[productId].lastSync = new Date().toISOString();

      saveInventory(inventory);

      return NextResponse.json({
        success: true,
        message: `Đã thêm ${accounts.length} account vào sản phẩm ${productId}`,
        totalAccounts: inventory[productId].accounts.length
      });
    }

    if (action === 'clear') {
      // Xóa toàn bộ inventory của sản phẩm
      if (productId && inventory[productId]) {
        delete inventory[productId];
        saveInventory(inventory);
      }

      return NextResponse.json({
        success: true,
        message: `Đã xóa inventory của sản phẩm ${productId}`
      });
    }

    return NextResponse.json({ 
      success: false, 
      message: 'Action không hợp lệ. Dùng: sync_all, add, clear' 
    }, { status: 400 });

  } catch (error) {
    console.error('Error syncing inventory:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Lỗi server' 
    }, { status: 500 });
  }
}

// GET: Lấy inventory hiện tại (để Bot hoặc Admin kiểm tra)
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get('productId');
    const secret = searchParams.get('secret');

    // Xác thực secret key
    if (secret !== SYNC_SECRET) {
      return NextResponse.json({ 
        success: false, 
        message: 'Unauthorized' 
      }, { status: 401 });
    }

    const inventory = getInventory();

    if (productId) {
      const product = inventory[productId];
      if (!product) {
        return NextResponse.json({
          success: true,
          product: null,
          available: 0,
          message: 'Sản phẩm không có trong kho'
        });
      }

      return NextResponse.json({
        success: true,
        product: {
          productId: product.productId,
          productName: product.productName,
          available: product.accounts?.length || 0,
          lastSync: product.lastSync
        }
      });
    }

    // Trả về tổng quan tất cả sản phẩm
    const summary = Object.values(inventory).map((p: any) => ({
      productId: p.productId,
      productName: p.productName,
      available: p.accounts?.length || 0,
      lastSync: p.lastSync
    }));

    return NextResponse.json({
      success: true,
      inventory: summary,
      totalProducts: summary.length
    });

  } catch (error) {
    console.error('Error getting inventory:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Lỗi server' 
    }, { status: 500 });
  }
}


















