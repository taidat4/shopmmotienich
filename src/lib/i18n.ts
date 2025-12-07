// Translation files
export const translations = {
  vi: {
    // Sidebar
    sidebar: {
      title: "SHOP MMO Tiện Ích",
      subtitle: "Hoàn toàn tự động",
      language: "Ngôn ngữ:",
      currency: "Tiền tệ:",
      balance: "SỐ DƯ",
      discount: "GIẢM",
      buyServices: "MUA DỊCH VỤ",
      deposit: "NẠP TIỀN",
      home: "Trang Chủ",
      products: "Sản Phẩm",
      buyAccount: "Mua Tài Khoản",
      warranty: "Bảo hành",
      news: "Tin tức",
      zaloGroup: "Nhóm Zalo",
      purchaseHistory: "Lịch Sử Mua Hàng",
      bank: "Ngân Hàng",
      invoice: "Hoá Đơn",
      other: "KHÁC",
      articles: "Bài Viết",
      tools: "Công Cụ",
      faq: "FAQ",
      apiDocs: "Tài Liệu API",
      contact: "Liên Hệ",
    },
    // Header
    header: {
      wallet: "Ví",
      notifications: "Thông báo",
      member: "Thành viên",
      profile: "Trang cá nhân",
      changePassword: "Thay đổi mật khẩu",
      activityLog: "Nhật ký hoạt động",
      balanceHistory: "Biến động số dư",
      security: "Bảo mật",
      logout: "Đăng xuất",
    },
    // Common
    common: {
      vietnamese: "Tiếng Việt",
      english: "English",
      vnd: "VND",
      usd: "USD",
    },
  },
  en: {
    // Sidebar
    sidebar: {
      title: "SHOP MMO Utilities",
      subtitle: "Fully Automatic",
      language: "Language:",
      currency: "Currency:",
      balance: "BALANCE",
      discount: "DISCOUNT",
      buyServices: "BUY SERVICES",
      deposit: "DEPOSIT",
      home: "Home",
      products: "Products",
      buyAccount: "Buy Account",
      warranty: "Warranty",
      news: "News",
      zaloGroup: "Zalo Group",
      purchaseHistory: "Purchase History",
      bank: "Bank",
      invoice: "Invoice",
      other: "OTHER",
      articles: "Articles",
      tools: "Tools",
      faq: "FAQ",
      apiDocs: "API Documentation",
      contact: "Contact",
    },
    // Header
    header: {
      wallet: "Wallet",
      notifications: "Notifications",
      member: "Member",
      profile: "Profile",
      changePassword: "Change Password",
      activityLog: "Activity Log",
      balanceHistory: "Balance History",
      security: "Security",
      logout: "Logout",
    },
    // Common
    common: {
      vietnamese: "Vietnamese",
      english: "English",
      vnd: "VND",
      usd: "USD",
    },
  },
};

export type Language = 'vi' | 'en';
export type TranslationKey = keyof typeof translations.vi;

export function getTranslation(lang: Language, key: string): string {
  const keys = key.split('.');
  let value: any = translations[lang];
  
  for (const k of keys) {
    value = value?.[k];
    if (value === undefined) {
      // Fallback to Vietnamese if key not found
      value = translations.vi;
      for (const k2 of keys) {
        value = value?.[k2];
      }
      break;
    }
  }
  
  return value || key;
}

