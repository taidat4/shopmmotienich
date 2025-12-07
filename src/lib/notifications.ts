// Helper để thêm thông báo
import fs from 'fs';
import path from 'path';

const notificationsFilePath = path.join(process.cwd(), 'src/data/notifications.json');

export type NotificationType = 'success' | 'warning' | 'info' | 'error';

export interface Notification {
  id: string;
  username: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export function addNotification(
  username: string, 
  type: NotificationType, 
  title: string, 
  message: string
): Notification {
  let notifications: Notification[] = [];
  
  try {
    if (fs.existsSync(notificationsFilePath)) {
      const fileData = fs.readFileSync(notificationsFilePath, 'utf8');
      notifications = JSON.parse(fileData);
    }
  } catch (error) {
    notifications = [];
  }

  const newNotification: Notification = {
    id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    username,
    type,
    title,
    message,
    read: false,
    createdAt: new Date().toISOString()
  };

  notifications.push(newNotification);
  
  // Giữ tối đa 100 thông báo cho mỗi user
  const userNotifs = notifications.filter(n => n.username === username);
  if (userNotifs.length > 100) {
    const oldestIds = userNotifs
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
      .slice(0, userNotifs.length - 100)
      .map(n => n.id);
    notifications = notifications.filter(n => !oldestIds.includes(n.id));
  }

  fs.writeFileSync(notificationsFilePath, JSON.stringify(notifications, null, 2));
  
  return newNotification;
}























