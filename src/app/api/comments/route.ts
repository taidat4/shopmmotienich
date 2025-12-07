// API Bình luận sản phẩm
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const commentsFilePath = path.join(process.cwd(), 'src/data/comments.json');
const usersFilePath = path.join(process.cwd(), 'src/data/users.json');

interface Comment {
  id: string;
  productId: number;
  username: string;
  fullName: string;
  avatar?: string;
  rating: number;
  content: string;
  createdAt: string;
  likes: number;
  replies: Reply[];
}

interface Reply {
  id: string;
  username: string;
  fullName: string;
  avatar?: string;
  content: string;
  createdAt: string;
  isAdmin: boolean;
}

const getComments = (): Comment[] => {
  try {
    if (fs.existsSync(commentsFilePath)) {
      const data = fs.readFileSync(commentsFilePath, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error reading comments:', error);
  }
  return [];
};

const saveComments = (comments: Comment[]) => {
  fs.writeFileSync(commentsFilePath, JSON.stringify(comments, null, 2));
};

const getUsers = () => {
  try {
    if (fs.existsSync(usersFilePath)) {
      const data = fs.readFileSync(usersFilePath, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error reading users:', error);
  }
  return [];
};

// GET - Lấy bình luận theo productId
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get('productId');

    if (!productId) {
      return NextResponse.json({
        success: false,
        message: 'Thiếu productId'
      }, { status: 400 });
    }

    const comments = getComments();
    const productComments = comments
      .filter(c => c.productId === parseInt(productId))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    // Tính điểm trung bình
    const totalRating = productComments.reduce((sum, c) => sum + c.rating, 0);
    const avgRating = productComments.length > 0 ? totalRating / productComments.length : 0;

    return NextResponse.json({
      success: true,
      comments: productComments,
      totalComments: productComments.length,
      avgRating: Math.round(avgRating * 10) / 10
    });

  } catch (error) {
    console.error('Error getting comments:', error);
    return NextResponse.json({
      success: false,
      message: 'Lỗi server'
    }, { status: 500 });
  }
}

// POST - Thêm bình luận mới
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { productId, username, rating, content } = body;

    if (!productId || !username || !content) {
      return NextResponse.json({
        success: false,
        message: 'Thiếu thông tin bắt buộc'
      }, { status: 400 });
    }

    // Lấy thông tin user
    const users = getUsers();
    const user = users.find((u: any) => u.username === username);
    
    if (!user) {
      return NextResponse.json({
        success: false,
        message: 'Người dùng không tồn tại'
      }, { status: 404 });
    }

    const comments = getComments();
    
    const newComment: Comment = {
      id: `CMT${Date.now()}`,
      productId: parseInt(productId),
      username: username,
      fullName: user.fullName || username,
      avatar: user.avatar || null,
      rating: rating || 5,
      content: content.trim(),
      createdAt: new Date().toISOString(),
      likes: 0,
      replies: []
    };

    comments.push(newComment);
    saveComments(comments);

    return NextResponse.json({
      success: true,
      message: 'Đã thêm bình luận',
      comment: newComment
    });

  } catch (error) {
    console.error('Error adding comment:', error);
    return NextResponse.json({
      success: false,
      message: 'Lỗi server'
    }, { status: 500 });
  }
}

// DELETE - Xóa bình luận (chỉ admin hoặc chủ comment)
export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const commentId = searchParams.get('commentId');
    const username = searchParams.get('username');

    if (!commentId || !username) {
      return NextResponse.json({
        success: false,
        message: 'Thiếu thông tin'
      }, { status: 400 });
    }

    const comments = getComments();
    const commentIndex = comments.findIndex(c => c.id === commentId);

    if (commentIndex === -1) {
      return NextResponse.json({
        success: false,
        message: 'Không tìm thấy bình luận'
      }, { status: 404 });
    }

    // Chỉ cho phép admin hoặc chủ comment xóa
    const comment = comments[commentIndex];
    if (comment.username !== username && username !== 'admin') {
      return NextResponse.json({
        success: false,
        message: 'Không có quyền xóa bình luận này'
      }, { status: 403 });
    }

    comments.splice(commentIndex, 1);
    saveComments(comments);

    return NextResponse.json({
      success: true,
      message: 'Đã xóa bình luận'
    });

  } catch (error) {
    console.error('Error deleting comment:', error);
    return NextResponse.json({
      success: false,
      message: 'Lỗi server'
    }, { status: 500 });
  }
}





















