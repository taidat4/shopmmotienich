// ==========================================
// CONFIG MAPPING PRODUCT ID → SHEET NAME
// ==========================================
// File này để map nhanh productId → tên sheet trong Google Sheets
// Cách cập nhật: Sửa mapping ở đây, save → XONG!

export const PRODUCT_SHEET_MAPPING: { [key: number]: string } = {
  1: 'Veo3 Ultra 45',
  2: 'Ultra + 30tb',  // Sản phẩm: VEO3 1000 CREDIT -2TB DRIVER
  3: 'Capcut tháng',       // Sản phẩm: Capcut Pro Chính Chủ
  4: 'Canva pro',
  5: 'Midjourney',
  6: 'Suno AI',
  // Thêm mapping cho các productId khác ở đây...
  // Ví dụ:
  // 7: 'Tên Sheet Thật',
  // 8: 'Tên Sheet Thật',
};

// Helper function để lấy sheet name
export const getSheetNameByProductId = (productId: number): string | null => {
  return PRODUCT_SHEET_MAPPING[productId] || null;
};

