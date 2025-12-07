import { promises as fs } from 'fs';
import path from 'path';

const ADMIN_CHAT_DIR = path.join(process.cwd(), 'admin-chat');

export interface AdminChatMessage {
  id: string;
  text: string;
  isAdmin: boolean; // true = từ admin, false = từ khách
  timestamp: string;
  read: boolean;
}

export interface AdminChatSession {
  sessionId: string;
  telegramChatId?: number; // Chat ID với admin trên Telegram
  customerName: string; // Tên khách hàng
  createdAt: string;
  updatedAt: string;
  messages: AdminChatMessage[];
  isActive: boolean; // true = đang chat với admin
}

// Đảm bảo thư mục tồn tại
async function ensureDir() {
  try {
    await fs.mkdir(ADMIN_CHAT_DIR, { recursive: true });
  } catch (error) {
    // Ignore if exists
  }
}

// Đọc session
export async function getAdminChatSession(sessionId: string): Promise<AdminChatSession | null> {
  await ensureDir();
  const filePath = path.join(ADMIN_CHAT_DIR, `${sessionId}.json`);
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    return null;
  }
}

// Lưu session
export async function saveAdminChatSession(session: AdminChatSession): Promise<void> {
  await ensureDir();
  const filePath = path.join(ADMIN_CHAT_DIR, `${session.sessionId}.json`);
  await fs.writeFile(filePath, JSON.stringify(session, null, 2), 'utf-8');
}

// Thêm tin nhắn từ khách
export async function addCustomerMessage(sessionId: string, text: string, customerName?: string): Promise<AdminChatSession> {
  let session = await getAdminChatSession(sessionId);
  
  if (!session) {
    // Xác định tên khách hàng từ sessionId hoặc customerName
    let name = customerName || 'Khách';
    if (sessionId.startsWith('user_')) {
      name = sessionId.replace('user_', '');
    } else if (sessionId.startsWith('guest_')) {
      name = 'Khách vãng lai';
    }
    
    session = {
      sessionId,
      customerName: name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [],
      isActive: true
    };
  }
  
  // Cập nhật tên nếu có
  if (customerName && customerName !== 'Khách') {
    session.customerName = customerName;
  }
  
  const message: AdminChatMessage = {
    id: `msg_${Date.now()}`,
    text,
    isAdmin: false,
    timestamp: new Date().toISOString(),
    read: false
  };
  
  session.messages.push(message);
  session.updatedAt = new Date().toISOString();
  session.isActive = true;
  
  await saveAdminChatSession(session);
  return session;
}

// Thêm tin nhắn từ admin
export async function addAdminMessage(sessionId: string, text: string): Promise<AdminChatSession | null> {
  const session = await getAdminChatSession(sessionId);
  
  if (!session) {
    return null;
  }
  
  const message: AdminChatMessage = {
    id: `msg_${Date.now()}`,
    text,
    isAdmin: true,
    timestamp: new Date().toISOString(),
    read: false
  };
  
  session.messages.push(message);
  session.updatedAt = new Date().toISOString();
  
  await saveAdminChatSession(session);
  return session;
}

// Lấy tin nhắn mới (chưa đọc) từ admin
export async function getUnreadAdminMessages(sessionId: string): Promise<AdminChatMessage[]> {
  const session = await getAdminChatSession(sessionId);
  
  if (!session) {
    return [];
  }
  
  const unread = session.messages.filter(m => m.isAdmin && !m.read);
  
  // Đánh dấu đã đọc
  if (unread.length > 0) {
    session.messages = session.messages.map(m => ({
      ...m,
      read: m.isAdmin ? true : m.read
    }));
    await saveAdminChatSession(session);
  }
  
  return unread;
}

// Mapping sessionId <-> Telegram message
const SESSION_MAP_FILE = path.join(ADMIN_CHAT_DIR, '_session_map.json');

interface SessionMap {
  [telegramMessageId: string]: string; // telegram message id -> sessionId
}

export async function getSessionMap(): Promise<SessionMap> {
  await ensureDir();
  try {
    const content = await fs.readFile(SESSION_MAP_FILE, 'utf-8');
    return JSON.parse(content);
  } catch {
    return {};
  }
}

export async function saveSessionMap(map: SessionMap): Promise<void> {
  await ensureDir();
  await fs.writeFile(SESSION_MAP_FILE, JSON.stringify(map, null, 2), 'utf-8');
}

export async function mapTelegramToSession(telegramMessageId: string, sessionId: string): Promise<void> {
  const map = await getSessionMap();
  map[telegramMessageId] = sessionId;
  await saveSessionMap(map);
}

export async function getSessionByTelegramMessage(telegramMessageId: string): Promise<string | null> {
  const map = await getSessionMap();
  return map[telegramMessageId] || null;
}

