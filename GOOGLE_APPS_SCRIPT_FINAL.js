// ==========================================
// GOOGLE APPS SCRIPT - API CHO SHOP MMO
// COPY TOÀN BỘ CODE NÀY VÀO GOOGLE APPS SCRIPT
// KHÔNG CẦN SHARE EMAIL - CHẠY VỚI QUYỀN CỦA BẠN
// ==========================================

// SPREADSHEET_ID - Lấy từ URL Google Sheet
// URL: https://docs.google.com/spreadsheets/d/1qI-kpaWbEZg-Nhqm3U4m5KMHSnTYlHhCh_qx0JrGRnE/edit
const SPREADSHEET_ID = '1qI-kpaWbEZg-Nhqm3U4m5KMHSnTYlHhCh_qx0JrGRnE';
// MAIN_SHEET_NAME đã bỏ - không cần sheet mapping nữa, trực tiếp map productId → sheet name

// ==========================================
// 1. LẤY SỐ LƯỢNG HÀNG (CHƯA BÁN) - GET REQUEST
// ==========================================
function doGet(e) {
  // Kiểm tra an toàn: e có thể undefined khi chạy trực tiếp trong editor
  if (!e || !e.parameter) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: 'Invalid request. Use Web App URL with parameters: ?action=getStock&productId=1'
    })).setMimeType(ContentService.MimeType.JSON);
  }

  const action = e.parameter.action;
  const productId = e.parameter.productId;

  // Validate productId
  if (!productId) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: 'Thiếu productId. Sử dụng: ?action=getStock&productId=1'
    })).setMimeType(ContentService.MimeType.JSON);
  }

  const productIdNum = parseInt(productId);
  if (isNaN(productIdNum)) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: 'productId phải là số. Ví dụ: ?action=getStock&productId=1'
    })).setMimeType(ContentService.MimeType.JSON);
  }

  if (action === 'getStock') {
    return getStock(productIdNum);
  }

  if (action === 'getSheetName') {
    return getSheetName(productIdNum);
  }

  return ContentService.createTextOutput(JSON.stringify({
    success: false,
    message: 'Invalid action. Use: getStock or getSheetName'
  })).setMimeType(ContentService.MimeType.JSON);
}

// ==========================================
// 2. LẤY HÀNG VÀ ĐÁNH DẤU ĐÃ BÁN - POST REQUEST
// ==========================================
function doPost(e) {
  try {
    // Kiểm tra an toàn: e có thể undefined khi chạy trực tiếp trong editor
    if (!e || !e.postData || !e.postData.contents) {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: 'Invalid request. Use Web App URL with POST method and JSON body'
      })).setMimeType(ContentService.MimeType.JSON);
    }

    const data = JSON.parse(e.postData.contents);
    const action = data.action;

    // Validate productId
    if (!data.productId) {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: 'Thiếu productId trong request body'
      })).setMimeType(ContentService.MimeType.JSON);
    }

    const productIdNum = parseInt(data.productId);
    if (isNaN(productIdNum)) {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: 'productId phải là số'
      })).setMimeType(ContentService.MimeType.JSON);
    }

    // Update data với productId đã parse
    data.productId = productIdNum;

    if (action === 'getAndLockAccounts') {
      return getAndLockAccounts(data);
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: 'Invalid action. Use: getAndLockAccounts'
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// ==========================================
// HÀM PHỤ - LẤY TÊN SHEET TỪ PRODUCT ID
// ==========================================
// ⚠️ QUAN TRỌNG: Hàm này BẮT BUỘC đọc từ sheet "Kho hàng web"
// KHÔNG có hardcoded mapping - mọi thứ phải có trong Google Sheet
// 
// CẤU TRÚC SHEET "KHO HÀNG WEB":
// - Cột A: ID sản phẩm (số: 1, 2, 3...)
// - Cột B: Tên sheet THẬT chứa hàng (VD: "Veo3 Ultra 45", "ChatGPT plus")
//
// KHI THÊM SẢN PHẨM MỚI:
// 1. Mở Google Sheet → sheet "Kho hàng web"
// 2. Thêm dòng: Cột A = ID, Cột B = Tên sheet thật
// 3. Save - XONG! Không cần sửa code, không cần deploy lại
function getSheetName(productId) {
  try {
    // Validate productId
    if (productId === undefined || productId === null) {
      Logger.log('[Apps Script] ❌ productId là undefined hoặc null');
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: 'productId không được để trống'
      })).setMimeType(ContentService.MimeType.JSON);
    }

    Logger.log('[Apps Script] ========================================');
    Logger.log('[Apps Script] 🔍 Tìm sheet cho product ID: ' + productId);
    Logger.log('[Apps Script] 📋 Đang đọc từ sheet "Kho hàng web"...');
    
    // BƯỚC 1: Mở Spreadsheet và sheet "Kho hàng web"
    var ss;
    try {
      ss = SpreadsheetApp.openById(SPREADSHEET_ID);
      Logger.log('[Apps Script] ✓ Đã mở Spreadsheet: ' + SPREADSHEET_ID);
    } catch (e) {
      Logger.log('[Apps Script] ❌ Lỗi mở Spreadsheet: ' + e.toString());
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: 'Không thể mở Spreadsheet. Lỗi: ' + e.toString()
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    var mainSheet = ss.getSheetByName('Kho hàng web');
    if (!mainSheet) {
      Logger.log('[Apps Script] ❌ Sheet "Kho hàng web" không tồn tại!');
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: 'Sheet "Kho hàng web" không tồn tại. Vui lòng tạo sheet này với:\n- Cột A: ID sản phẩm\n- Cột B: Tên sheet thật'
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    // BƯỚC 2: Đọc dữ liệu từ "Kho hàng web"
    Logger.log('[Apps Script] ✓ Tìm thấy sheet "Kho hàng web"');
    var data = mainSheet.getDataRange().getValues();
    Logger.log('[Apps Script] 📊 Đọc được ' + data.length + ' dòng (bao gồm header)');
    
    if (data.length < 2) {
      Logger.log('[Apps Script] ⚠ Sheet "Kho hàng web" chỉ có header, chưa có dữ liệu');
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: 'Sheet "Kho hàng web" chưa có dữ liệu. Vui lòng thêm:\n- Cột A: ID sản phẩm\n- Cột B: Tên sheet thật'
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    // Log header để debug
    Logger.log('[Apps Script] Header: A1="' + (data[0][0] || '') + '", B1="' + (data[0][1] || '') + '"');
    
    // BƯỚC 3: Tìm productId trong cột A, lấy tên sheet từ cột B
    var productId_num = Number(productId);
    Logger.log('[Apps Script] 🔎 Đang tìm productId ' + productId + ' (số: ' + productId_num + ')...');
    
    for (var i = 1; i < data.length; i++) {
      var colA = data[i][0]; // Cột A: ID
      var colB = data[i][1]; // Cột B: Tên sheet thật
      
      // Convert cột A về number để so sánh
      var colA_num = Number(colA);
      
      // Match theo productId (so sánh cả string và number để chắc chắn)
      var isMatch = false;
      if (colA == productId || colA_num == productId_num) {
        isMatch = true;
      }
      
      // Log từng dòng để debug (chỉ log 5 dòng đầu)
      if (i <= 5) {
        Logger.log('[Apps Script] Dòng ' + (i + 1) + ': A=' + colA + ' (num:' + colA_num + ') B="' + colB + '" Match:' + isMatch);
      }
      
      // Nếu match VÀ cột B có giá trị
      if (isMatch && colB && colB.toString().trim() !== '') {
        var sheetName = colB.toString().trim();
        Logger.log('[Apps Script] ✅✅✅ TÌM THẤY! ProductId ' + productId + ' → Sheet: "' + sheetName + '"');
        Logger.log('[Apps Script] ========================================');
        
        return ContentService.createTextOutput(JSON.stringify({
          success: true,
          sheetName: sheetName,
          productId: productId,
          source: 'Kho hàng web'
        })).setMimeType(ContentService.MimeType.JSON);
      }
    }
    
    // KHÔNG TÌM THẤY
    Logger.log('[Apps Script] ❌❌❌ KHÔNG TÌM THẤY productId ' + productId + ' trong sheet "Kho hàng web"');
    Logger.log('[Apps Script] 📝 Vui lòng thêm vào sheet "Kho hàng web":');
    Logger.log('[Apps Script]    - Cột A: ' + productId);
    Logger.log('[Apps Script]    - Cột B: Tên sheet thật (VD: "ChatGPT plus")');
    Logger.log('[Apps Script] ========================================');
    
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: 'Không tìm thấy sheet cho product ID ' + productId + '.\n\nVui lòng thêm vào sheet "Kho hàng web":\n- Cột A: ' + productId + '\n- Cột B: Tên sheet thật chứa hàng\n\nSau đó refresh trang web - không cần deploy lại Apps Script!'
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    Logger.log('[Apps Script] ❌ Lỗi trong getSheetName: ' + error.toString());
    Logger.log('[Apps Script] Stack: ' + (error.stack || 'N/A'));
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: 'Lỗi hệ thống: ' + error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// ==========================================
// HÀM PHỤ - ĐẾM SỐ LƯỢNG HÀNG CHƯA BÁN
// ==========================================
// LOGIC ĐƠN GIẢN: Trực tiếp đọc sheet "Veo3 Ultra 45" (bỏ qua sheet mapping)
// Đếm số hàng có status "CHƯA BÁN" trong sheet thật
function getStock(productId) {
  try {
    // Bước 1: Lấy tên sheet trực tiếp từ productId (không cần đọc sheet mapping)
    var result = getSheetName(productId);
    var resultData = JSON.parse(result.getContent());
    
    if (!resultData.success) {
      return result; // Trả về lỗi nếu không tìm thấy mapping
    }
    
    // Bước 2: Lấy tên sheet thật (VD: "Veo3 Ultra 45")
    var sheetName = resultData.sheetName;
    Logger.log('[Apps Script] ✓ Đọc trực tiếp sheet: "' + sheetName + '"');
    Logger.log('[Apps Script] Bây giờ sẽ đếm hàng CHƯA BÁN trong sheet "' + sheetName + '"...');
    
    // Bước 3: Mở Spreadsheet và sheet thật - đây mới là nơi chứa hàng thực sự
    var ss;
    try {
      ss = SpreadsheetApp.openById(SPREADSHEET_ID);
      Logger.log('[Apps Script] ✓ Đã mở Spreadsheet bằng openById');
    } catch (e) {
      Logger.log('[Apps Script] ⚠ Lỗi openById, thử openByUrl...');
      try {
        var url = 'https://docs.google.com/spreadsheets/d/' + SPREADSHEET_ID + '/edit';
        ss = SpreadsheetApp.openByUrl(url);
        Logger.log('[Apps Script] ✓ Đã mở Spreadsheet bằng openByUrl');
      } catch (e2) {
        Logger.log('[Apps Script] ❌ Lỗi cả openById và openByUrl: ' + e.toString());
        return ContentService.createTextOutput(JSON.stringify({
          success: false,
          message: 'Không thể mở Spreadsheet. Vui lòng authorize Apps Script. Lỗi: ' + e.toString(),
          stock: 0
        })).setMimeType(ContentService.MimeType.JSON);
      }
    }
    
    var productSheet = ss.getSheetByName(sheetName); // Sheet thật chứa hàng
    
    if (!productSheet) {
      Logger.log('[Apps Script] ❌ Sheet "' + sheetName + '" không tồn tại');
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: 'Sheet "' + sheetName + '" không tồn tại'
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    Logger.log('[Apps Script] ✓ Đã mở sheet "' + sheetName + '" - đây là sheet THẬT chứa hàng');
    
    // Bước 4: Đọc dữ liệu từ sheet thật
    var data = productSheet.getDataRange().getValues();
    Logger.log('[Apps Script] Sheet "' + sheetName + '" có tổng cộng ' + data.length + ' dòng');
    var count = 0;
    
    // Bước 5: Đếm các hàng có status "CHƯA BÁN" VÀ cột A có nội dung
    // Cột A: Account/Email (PHẢI CÓ NỘI DUNG)
    // Cột B: Status (CHƯA BÁN / ĐÃ BÁN / BẢO HÀNH)
    // Bỏ qua header row (row 0)
    for (var i = 1; i < data.length; i++) {
      var account = (data[i][0] || '').toString().trim();
      var status = (data[i][1] || '').toString().trim().toUpperCase();
      
      // CHỈ ĐẾM KHI: Cột A có nội dung VÀ Status = "CHƯA BÁN"
      if (account && status === 'CHƯA BÁN') {
        count++;
        if (count <= 3) { // Log 3 hàng đầu tiên để debug
          Logger.log('[Apps Script] Hàng ' + i + ': Account=' + account.substring(0, 30) + '..., Status=' + status);
        }
      }
    }
    
    Logger.log('[Apps Script] ✓ Tổng số hàng CHƯA BÁN trong sheet "' + sheetName + '": ' + count);
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      productId: parseInt(productId),
      stock: count
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: error.toString(),
      stock: 0
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// ==========================================
// HÀM PHỤ - LẤY HÀNG VÀ ĐÁNH DẤU ĐÃ BÁN
// ==========================================
// LOGIC ĐƠN GIẢN: Trực tiếp đọc sheet "Veo3 Ultra 45" (bỏ qua sheet mapping)
// 1. Lấy tên sheet trực tiếp từ productId
// 2. Đọc sheet thật đó (VD: "Veo3 Ultra 45") - đây là nơi chứa hàng thực sự
// 3. Tìm các hàng "CHƯA BÁN" trong sheet thật (từ trên xuống dưới - FIFO)
// 4. Lấy đủ số lượng và đánh dấu "ĐÃ BÁN", ghi ngày và orderCode
function getAndLockAccounts(data) {
  try {
    var productId = data.productId;
    var quantity = data.quantity || 1;
    var orderCode = data.orderCode;
    
    // Bước 1: Lấy tên sheet trực tiếp từ productId (không cần đọc sheet mapping)
    var sheetNameResult = getSheetName(productId);
    var sheetNameData = JSON.parse(sheetNameResult.getContent());
    
    if (!sheetNameData.success) {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: sheetNameData.message
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    // Bước 2: Lấy tên sheet thật (VD: "Veo3 Ultra 45")
    var sheetName = sheetNameData.sheetName;
    Logger.log('[Apps Script] ✓ Đọc trực tiếp sheet: "' + sheetName + '"');
    Logger.log('[Apps Script] Bây giờ sẽ lấy hàng CHƯA BÁN từ sheet "' + sheetName + '"...');
    
    // Bước 3: Mở Spreadsheet và sheet thật - đây mới là nơi chứa hàng thực sự
    var ss;
    try {
      ss = SpreadsheetApp.openById(SPREADSHEET_ID);
      Logger.log('[Apps Script] ✓ Đã mở Spreadsheet bằng openById');
    } catch (e) {
      Logger.log('[Apps Script] ⚠ Lỗi openById, thử openByUrl...');
      try {
        var url = 'https://docs.google.com/spreadsheets/d/' + SPREADSHEET_ID + '/edit';
        ss = SpreadsheetApp.openByUrl(url);
        Logger.log('[Apps Script] ✓ Đã mở Spreadsheet bằng openByUrl');
      } catch (e2) {
        Logger.log('[Apps Script] ❌ Lỗi cả openById và openByUrl: ' + e.toString());
        return ContentService.createTextOutput(JSON.stringify({
          success: false,
          message: 'Không thể mở Spreadsheet. Vui lòng authorize Apps Script. Lỗi: ' + e.toString()
        })).setMimeType(ContentService.MimeType.JSON);
      }
    }
    
    var productSheet = ss.getSheetByName(sheetName); // Sheet thật chứa hàng
    
    if (!productSheet) {
      Logger.log('[Apps Script] ❌ Sheet "' + sheetName + '" không tồn tại');
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: 'Sheet "' + sheetName + '" không tồn tại'
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    Logger.log('[Apps Script] ✓ Đã mở sheet "' + sheetName + '" - đây là sheet THẬT chứa hàng');
    
    // Bước 4: Đọc dữ liệu từ sheet thật
    var dataRange = productSheet.getDataRange();
    var values = dataRange.getValues();
    Logger.log('[Apps Script] Sheet "' + sheetName + '" có tổng cộng ' + values.length + ' dòng');
    
    // Bước 5: Tìm các hàng CHƯA BÁN trong sheet thật (từ trên xuống dưới - FIFO)
    // Cột A: Account/Email (PHẢI CÓ NỘI DUNG)
    // Cột B: Status (CHƯA BÁN / ĐÃ BÁN / BẢO HÀNH)
    // CHỈ LẤY KHI: Cột A có nội dung VÀ Status = "CHƯA BÁN"
    var availableRows = [];
    for (var i = 1; i < values.length; i++) { // Bỏ qua header row
      var account = (values[i][0] || '').toString().trim(); // Cột A: Account
      var status = (values[i][1] || '').toString().trim().toUpperCase(); // Cột B: Status
      
      // CHỈ LẤY KHI: Cột A có nội dung (account không rỗng) VÀ Status = "CHƯA BÁN"
      if (account && status === 'CHƯA BÁN') {
        availableRows.push({
          rowIndex: i + 1, // Google Sheets đếm từ 1
          account: account
        });
        if (availableRows.length <= 3) { // Log 3 hàng đầu tiên
          Logger.log('[Apps Script] Tìm thấy hàng CHƯA BÁN #' + availableRows.length + ': Row ' + (i+1) + ', Account=' + account.substring(0, 40) + '...');
        }
      }
    }
    
    Logger.log('[Apps Script] ✓ Tổng số hàng CHƯA BÁN trong sheet "' + sheetName + '": ' + availableRows.length);
    
    if (availableRows.length < quantity) {
      Logger.log('[Apps Script] ❌ Không đủ hàng. Cần ' + quantity + ', chỉ có ' + availableRows.length);
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: 'Không đủ hàng. Cần ' + quantity + ', chỉ có ' + availableRows.length
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    // Lấy đủ số lượng từ trên xuống dưới (FIFO)
    var selectedRows = availableRows.slice(0, quantity);
    Logger.log('[Apps Script] Sẽ lấy ' + selectedRows.length + ' hàng từ sheet "' + sheetName + '"');
    
    var accounts = [];
    var now = new Date();
    var dateStr = now.getDate() + '/' + (now.getMonth() + 1);
    
    // Bước 6: Cập nhật từng dòng đã lấy trong sheet thật
    // Cột B: Status → "ĐÃ BÁN"
    // Cột C: Ngày/Tháng → "6/12"
    // Cột F: ID Đơn Hàng → orderCode
    for (var j = 0; j < selectedRows.length; j++) {
      var row = selectedRows[j];
      
      Logger.log('[Apps Script] Đang cập nhật Row ' + row.rowIndex + ' trong sheet "' + sheetName + '": Account=' + row.account.substring(0, 40) + '...');
      
      // Cập nhật cột B (Tình trạng) → "ĐÃ BÁN"
      productSheet.getRange(row.rowIndex, 2).setValue('ĐÃ BÁN');
      
      // Cập nhật cột C (Ngày/Tháng) → "6/12"
      productSheet.getRange(row.rowIndex, 3).setValue(dateStr);
      
      // Cập nhật cột F (ID Đơn Hàng) nếu có
      if (orderCode) {
        productSheet.getRange(row.rowIndex, 6).setValue(orderCode);
        Logger.log('[Apps Script] Đã ghi orderCode "' + orderCode + '" vào cột F');
      }
      
      accounts.push(row.account);
      Logger.log('[Apps Script] ✓ Đã cập nhật Row ' + row.rowIndex + ' thành ĐÃ BÁN');
    }
    
    // Lưu thay đổi
    SpreadsheetApp.flush();
    Logger.log('[Apps Script] ✓ Đã lưu tất cả thay đổi vào sheet "' + sheetName + '"');
    
    var remaining = availableRows.length - quantity;
    Logger.log('[Apps Script] ✓ Hoàn thành! Đã lấy ' + accounts.length + ' accounts từ sheet "' + sheetName + '", còn lại ' + remaining + ' hàng');
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      accounts: accounts,
      remaining: remaining,
      sheetName: sheetName
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    Logger.log('[Apps Script] ❌ Lỗi trong getAndLockAccounts: ' + error.toString());
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// ==========================================
// FUNCTION TEST - ĐỂ TEST TRỰC TIẾP TRONG EDITOR
// ==========================================
function testGetStock() {
  var result = getStock(1);
  Logger.log(result.getContent());
}

function testGetAndLock() {
  var result = getAndLockAccounts({
    productId: 1,
    quantity: 1,
    orderCode: 'TEST_' + Date.now()
  });
  Logger.log(result.getContent());
}

