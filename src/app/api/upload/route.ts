import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

// Thư mục lưu file upload
const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads');

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json({ success: false, error: 'No file provided' }, { status: 400 });
    }

    // Kiểm tra kích thước file (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ success: false, error: 'File too large (max 10MB)' }, { status: 400 });
    }

    // Tạo thư mục nếu chưa tồn tại
    try {
      await mkdir(UPLOAD_DIR, { recursive: true });
    } catch (e) {}

    // Tạo tên file unique
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 8);
    const ext = path.extname(file.name);
    const fileName = `${timestamp}_${randomStr}${ext}`;
    const filePath = path.join(UPLOAD_DIR, fileName);

    // Lưu file
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    // Xác định loại file
    const isImage = file.type.startsWith('image/');
    const fileUrl = `/uploads/${fileName}`;

    return NextResponse.json({
      success: true,
      file: {
        name: file.name,
        url: fileUrl,
        type: file.type,
        size: file.size,
        isImage
      }
    });

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ success: false, error: 'Upload failed' }, { status: 500 });
  }
}






















