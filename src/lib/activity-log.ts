// Helper function để tạo activity log
export async function createActivityLog(
  username: string,
  action: string,
  ipAddress?: string,
  userAgent?: string
) {
  try {
    const response = await fetch('/api/activity-log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username,
        action,
        ipAddress: ipAddress || 'Unknown',
        userAgent: userAgent || 'Unknown'
      }),
    });
    return await response.json();
  } catch (error) {
    console.error('Error creating activity log:', error);
    return { success: false };
  }
}

// Helper function để lấy IP và User-Agent từ request (server-side)
export function getClientInfo(req: Request) {
  // Lấy IP từ headers
  const forwarded = req.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0] : req.headers.get('x-real-ip') || 'Unknown';
  
  // Lấy User-Agent
  const userAgent = req.headers.get('user-agent') || 'Unknown';
  
  return { ipAddress: ip, userAgent };
}



