import fs from 'fs';
import path from 'path';

// Đường dẫn lưu chatlog
const CHATLOG_DIR = path.join(process.cwd(), 'chatlog');

// Đảm bảo folder tồn tại
function ensureDir() {
  if (!fs.existsSync(CHATLOG_DIR)) {
    fs.mkdirSync(CHATLOG_DIR, { recursive: true });
  }
}

// Tạo tên file an toàn từ sessionId
function getSafeFileName(sessionId: string): string {
  const safe = sessionId.replace(/[^a-zA-Z0-9_-]/g, '_');
  return `${safe}.json`;
}

// Đường dẫn file cho một session
function getFilePath(sessionId: string): string {
  return path.join(CHATLOG_DIR, getSafeFileName(sessionId));
}

export interface ChatMessage {
  role: 'user' | 'bot';
  content: string;
  timestamp: string;
}

export interface ChatSession {
  sessionId: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

// Lưu tin nhắn vào chatlog
export function saveChatMessage(sessionId: string, role: 'user' | 'bot', content: string): void {
  try {
    ensureDir();
    const filePath = getFilePath(sessionId);
    
    let session: ChatSession;
    
    if (fs.existsSync(filePath)) {
      // Đọc session hiện tại
      const data = fs.readFileSync(filePath, 'utf-8');
      session = JSON.parse(data);
    } else {
      // Tạo session mới
      session = {
        sessionId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messages: []
      };
    }
    
    // Thêm tin nhắn mới
    session.messages.push({
      role,
      content,
      timestamp: new Date().toISOString()
    });
    session.updatedAt = new Date().toISOString();
    
    // Giới hạn tối đa 100 tin nhắn mỗi session
    if (session.messages.length > 100) {
      session.messages = session.messages.slice(-100);
    }
    
    // Lưu file
    fs.writeFileSync(filePath, JSON.stringify(session, null, 2), 'utf-8');
    
  } catch (error) {
    console.error('Error saving chat message:', error);
  }
}

// Đọc lịch sử chat của một session
export function getChatHistory(sessionId: string, limit: number = 20): ChatMessage[] {
  try {
    ensureDir();
    const filePath = getFilePath(sessionId);
    
    if (!fs.existsSync(filePath)) {
      return [];
    }
    
    const data = fs.readFileSync(filePath, 'utf-8');
    const session: ChatSession = JSON.parse(data);
    
    // Lấy N tin nhắn gần nhất
    return session.messages.slice(-limit);
    
  } catch (error) {
    console.error('Error reading chat history:', error);
    return [];
  }
}

// Đọc tất cả các session gần đây (để bot học hỏi)
export function getRecentConversations(limit: number = 10): string {
  try {
    ensureDir();
    
    const files = fs.readdirSync(CHATLOG_DIR)
      .filter(f => f.endsWith('.json'))
      .map(f => ({
        name: f,
        path: path.join(CHATLOG_DIR, f),
        mtime: fs.statSync(path.join(CHATLOG_DIR, f)).mtime
      }))
      .sort((a, b) => b.mtime.getTime() - a.mtime.getTime())
      .slice(0, limit);
    
    let conversationsText = '';
    
    for (const file of files) {
      try {
        const data = fs.readFileSync(file.path, 'utf-8');
        const session: ChatSession = JSON.parse(data);
        
        // Lấy 5 tin nhắn gần nhất của mỗi session
        const recentMessages = session.messages.slice(-5);
        
        if (recentMessages.length > 0) {
          conversationsText += `\n--- Cuộc hội thoại ---\n`;
          for (const msg of recentMessages) {
            const roleLabel = msg.role === 'user' ? 'Khách' : 'Bot';
            conversationsText += `${roleLabel}: ${msg.content}\n`;
          }
        }
      } catch {
        // Skip invalid files
      }
    }
    
    return conversationsText;
    
  } catch (error) {
    console.error('Error reading recent conversations:', error);
    return '';
  }
}

// Lấy thống kê chatlog
export function getChatStats(): { totalSessions: number; totalMessages: number } {
  try {
    ensureDir();
    
    const files = fs.readdirSync(CHATLOG_DIR).filter(f => f.endsWith('.json'));
    let totalMessages = 0;
    
    for (const file of files) {
      try {
        const data = fs.readFileSync(path.join(CHATLOG_DIR, file), 'utf-8');
        const session: ChatSession = JSON.parse(data);
        totalMessages += session.messages.length;
      } catch {
        // Skip
      }
    }
    
    return {
      totalSessions: files.length,
      totalMessages
    };
    
  } catch (error) {
    return { totalSessions: 0, totalMessages: 0 };
  }
}























