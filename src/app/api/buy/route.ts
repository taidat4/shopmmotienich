// app/api/buy/route.ts
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { products } from '../../../data/products';
import { getAndLockMultipleAccounts } from '@/lib/google-sheets';
import { sendOrderNotification } from '@/lib/telegram-notify';
import { getInventory, saveInventory } from '@/lib/inventory-local';

const usersFilePath = path.join(process.cwd(), 'src/data/users.json');
const invoicesFilePath = path.join(process.cwd(), 'src/data/invoices.json');

const getUsers = () => {
  try {
    const fileData = fs.readFileSync(usersFilePath, 'utf8');
    return JSON.parse(fileData);
  } catch (error) {
    return [];
  }
};

const saveUsers = (users: any[]) => {
  fs.writeFileSync(usersFilePath, JSON.stringify(users, null, 2));
};

const getInvoices = () => {
  try {
    if (!fs.existsSync(invoicesFilePath)) {
      return [];
    }
    const fileData = fs.readFileSync(invoicesFilePath, 'utf8');
    return JSON.parse(fileData);
  } catch (error) {
    return [];
  }
};

const saveInvoices = (invoices: any[]) => {
  fs.writeFileSync(invoicesFilePath, JSON.stringify(invoices, null, 2));
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { productId, username, amount, productName, duration, plan, quantity = 1 } = body;

    if (!productId || !username || !amount) {
      return NextResponse.json({ 
        success: false, 
        message: 'Thiếu thông tin sản phẩm, người dùng hoặc số tiền' 
      }, { status: 400 });
    }

    // Tìm sản phẩm
    const product = products.find(p => p.id === productId);
    if (!product) {
      return NextResponse.json({ 
        success: false, 
        message: 'Sản phẩm không tồn tại' 
      }, { status: 404 });
    }

    // Tìm user
    const users = getUsers();
    const userIndex = users.findIndex((u: any) => u.username === username);
    
    if (userIndex === -1) {
      return NextResponse.json({ 
        success: false, 
        message: 'Người dùng không tồn tại' 
      }, { status: 404 });
    }

    const user = users[userIndex];

    // Kiểm tra số dư
    if (!user.balance) {
      user.balance = 0;
    }
    if (!user.totalSpent) {
      user.totalSpent = 0;
    }

    const totalAmount = parseInt(amount);
    if (user.balance < totalAmount) {
      return NextResponse.json({ 
        success: false, 
        message: `Số dư không đủ. Bạn cần ${totalAmount.toLocaleString()}đ nhưng chỉ có ${user.balance.toLocaleString()}đ` 
      }, { status: 400 });
    }

    // Tạo invoice code trước để dùng cho Google Sheets
    const invoiceCode = `INV${Date.now()}`;

    // Lấy accounts từ Google Sheets (chỉ lấy các hàng có trạng thái "CHƯA BÁN")
    console.log(`[Buy API] Lấy ${quantity} sản phẩm từ Google Sheets cho product ID: ${productId}`);
    let accounts: string[] = [];
    let inventoryResult: any = null;

    try {
      inventoryResult = await getAndLockMultipleAccounts(productId, quantity, invoiceCode);
      
      if (inventoryResult.success && inventoryResult.accounts && inventoryResult.accounts.length > 0) {
        accounts = inventoryResult.accounts;
        console.log(`[Buy API] ✓ Đã lấy ${accounts.length} accounts từ Google Sheets`);
      } else {
        // Không có hàng trong Google Sheets - THÔNG BÁO USER-FRIENDLY
        const errorMsg = inventoryResult.message || '';
        console.log(`[Buy API] ❌ ${errorMsg}`);
        
        // Chuyển đổi lỗi kỹ thuật thành thông báo user-friendly
        let userMessage = 'Sản phẩm hiện đang hết hàng. Vui lòng thử lại sau.';
        
        if (errorMsg.includes('Không tìm thấy sheet') || errorMsg.includes('product ID')) {
          userMessage = 'Sản phẩm hiện đang hết hàng. Vui lòng thử lại sau.';
        } else if (errorMsg.includes('không có hàng') || errorMsg.includes('hết hàng')) {
          userMessage = 'Sản phẩm hiện đang hết hàng.';
        } else if (errorMsg.includes('Không đủ hàng')) {
          userMessage = errorMsg; // Giữ nguyên nếu đã là thông báo hợp lý
        }
        
        return NextResponse.json({ 
          success: false, 
          message: userMessage
        }, { status: 400 });
      }
    } catch (error: any) {
      // Kiểm tra nếu lỗi do chưa share email - THÔNG BÁO USER-FRIENDLY
      if (error.message?.includes('share email') || error.message?.includes('PERMISSION_DENIED') || error.message?.includes('Requested entity was not found')) {
        console.error(`[Buy API] ❌ Lỗi quyền truy cập Google Sheets: ${error.message}`);
        return NextResponse.json({ 
          success: false, 
          message: 'Sản phẩm hiện đang hết hàng. Vui lòng thử lại sau.'
        }, { status: 400 });
      }
      
      // Fallback về inventory local chỉ khi lỗi khác (không phải lỗi quyền)
      console.log(`[Buy API] ⚠ Lỗi Google Sheets: ${error.message}, thử fallback về inventory local...`);
      
      const inventory = getInventory();
      const inventoryProduct = inventory[productId.toString()];

      if (inventoryProduct && inventoryProduct.accounts && inventoryProduct.accounts.length > 0) {
        // Kiểm tra đủ số lượng không
        if (inventoryProduct.accounts.length < quantity) {
          return NextResponse.json({ 
            success: false, 
            message: `Không đủ hàng. Còn ${inventoryProduct.accounts.length} sản phẩm` 
          }, { status: 400 });
        }

        // Lấy accounts (FIFO - lấy từ đầu)
        accounts = [...inventoryProduct.accounts.slice(0, quantity)];
        // Xóa accounts đã lấy khỏi inventory
        inventoryProduct.accounts = inventoryProduct.accounts.slice(quantity);
        inventoryProduct.lastSync = new Date().toISOString();
        saveInventory(inventory);
        
        console.log(`[Buy API] ✓ Đã lấy ${accounts.length} accounts từ inventory local`);
      } else {
        // Cả Google Sheets và inventory local đều không có hàng
        const errorMsg = 'Sản phẩm hiện đang hết hàng';
        console.log(`[Buy API] ❌ ${errorMsg}`);
        return NextResponse.json({ 
          success: false, 
          message: errorMsg
        }, { status: 400 });
      }
    }

    // Trừ tiền và cập nhật totalSpent
    const previousBalance = user.balance;
    user.balance = previousBalance - totalAmount;
    user.totalSpent = (user.totalSpent || 0) + totalAmount;
    if (!user.totalOrders) {
      user.totalOrders = 0;
    }
    user.totalOrders = (user.totalOrders || 0) + 1;

    // Lưu lại
    saveUsers(users);

    // Tạo invoice (invoiceCode đã được tạo ở trên)
    const newInvoice = {
      id: Date.now().toString(),
      code: invoiceCode,
      amount: totalAmount,
      paymentMethod: 'Ví điện tử',
      username: username,
      productName: productName || product.name,
      productId: productId,
      duration: duration || null,
      plan: plan || null,
      quantity: quantity,
      type: 'PRODUCT_PURCHASE',
      status: 'PAID',
      createdAt: new Date().toISOString(),
      paidAt: new Date().toISOString(),
    };

    const invoices = getInvoices();
    invoices.push(newInvoice);
    saveInvoices(invoices);

    // Lưu accounts vào orders.json để hiển thị trong lịch sử
    try {
      const ordersFilePath = path.join(process.cwd(), 'src/data/orders.json');
      let orders = [];
      try {
        if (fs.existsSync(ordersFilePath)) {
          const fileData = fs.readFileSync(ordersFilePath, 'utf8');
          orders = JSON.parse(fileData);
        }
      } catch (e) {
        orders = [];
      }
      
      // Lưu order với accounts
      orders.push({
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        invoiceId: newInvoice.id,
        invoiceCode: invoiceCode,
        username: username,
        productId: productId,
        productName: productName || product.name,
        quantity: quantity,
        accounts: accounts.map((acc: string) => ({ product: acc })), // Format accounts để hiển thị
        createdAt: new Date().toISOString()
      });
      
      fs.writeFileSync(ordersFilePath, JSON.stringify(orders, null, 2));
      console.log(`[Buy API] ✓ Đã lưu ${accounts.length} accounts vào orders.json`);
    } catch (orderError) {
      console.error('[Buy API] Lỗi lưu orders:', orderError);
      // Không fail đơn hàng nếu lỗi lưu orders
    }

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
        changedAmount: -totalAmount, // Số âm vì trừ tiền
        currentAmount: user.balance,
        timestamp: new Date().toISOString(),
        content: `Mua sản phẩm: ${productName || product.name}`,
        type: 'purchase'
      });
      
      const dir = path.dirname(balanceHistoryPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(balanceHistoryPath, JSON.stringify(balanceHistory, null, 2));
    } catch (logError) {
      console.error('Error logging balance history:', logError);
    }

    // Gửi thông báo Telegram với đầy đủ thông tin đơn hàng
    try {
      await sendOrderNotification({
        orderCode: invoiceCode,
        invoiceId: newInvoice.id,
        productId: productId,
        productName: productName || product.name,
        quantity: quantity,
        totalPrice: totalAmount,
        customerName: user.fullName || user.username,
        customerUsername: username,
        duration: duration || undefined,
        plan: plan || undefined,
        accounts: accounts || []
      });
      console.log(`[Buy API] Đã gửi thông báo Telegram cho đơn hàng ${invoiceCode} với đầy đủ thông tin`);
    } catch (telegramError) {
      console.error('[Buy API] Lỗi gửi thông báo Telegram:', telegramError);
      // Không fail đơn hàng nếu Telegram lỗi
    }

    // Trả về đầy đủ thông tin
    return NextResponse.json({ 
      success: true, 
      message: "Mua thành công!", 
      invoice: newInvoice,
      accounts: accounts,
      newBalance: user.balance
    });
  } catch (error) {
    console.error('Error processing purchase:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Lỗi server' 
    }, { status: 500 });
  }
}