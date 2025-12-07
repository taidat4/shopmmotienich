import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const balanceHistoryFilePath = path.join(process.cwd(), 'src/data/balance-history.json');

const getBalanceHistory = () => {
  try {
    if (!fs.existsSync(balanceHistoryFilePath)) {
      return [];
    }
    const fileData = fs.readFileSync(balanceHistoryFilePath, 'utf8');
    return JSON.parse(fileData);
  } catch (error) {
    return [];
  }
};

const saveBalanceHistory = (history: any[]) => {
  // Đảm bảo thư mục tồn tại
  const dir = path.dirname(balanceHistoryFilePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(balanceHistoryFilePath, JSON.stringify(history, null, 2));
};

// GET - Lấy lịch sử biến động số dư của user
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

    const history = getBalanceHistory();
    const userHistory = history.filter((item: any) => item.username === username);

    return NextResponse.json({
      success: true,
      history: userHistory
    });

  } catch (error) {
    console.error('Error getting balance history:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Lỗi server' 
    }, { status: 500 });
  }
}

// POST - Tạo bản ghi biến động số dư mới
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { username, previousAmount, changedAmount, currentAmount, content, type } = body;

    if (!username || previousAmount === undefined || changedAmount === undefined || currentAmount === undefined || !content) {
      return NextResponse.json({ 
        success: false, 
        message: 'Thiếu thông tin cần thiết' 
      }, { status: 400 });
    }

    const history = getBalanceHistory();
    
    const newRecord = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      username,
      previousAmount: Number(previousAmount),
      changedAmount: Number(changedAmount),
      currentAmount: Number(currentAmount),
      timestamp: new Date().toISOString(),
      content,
      type: type || 'deposit'
    };

    history.push(newRecord);
    saveBalanceHistory(history);

    return NextResponse.json({
      success: true,
      record: newRecord
    });

  } catch (error) {
    console.error('Error creating balance history:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Lỗi server' 
    }, { status: 500 });
  }
}



