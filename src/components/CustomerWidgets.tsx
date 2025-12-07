"use client";
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import AIChatButton from './AIChatButton';
import FakePurchaseNotification from './FakePurchaseNotification';

// Các trang KHÔNG hiển thị AI button và fake notification
const HIDDEN_PATHS = ['/login', '/register', '/admin'];

export default function CustomerWidgets() {
  const pathname = usePathname();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Kiểm tra xem có phải trang cần ẩn không
    const shouldHide = HIDDEN_PATHS.some(path => pathname?.startsWith(path));
    setIsVisible(!shouldHide);
  }, [pathname]);

  // Không hiển thị ở các trang login, register, admin
  if (!isVisible) {
    return null;
  }

  return (
    <>
      {/* AI Chat Button - Góc phải dưới */}
      <AIChatButton />
      {/* Fake Purchase Notification */}
      <FakePurchaseNotification />
    </>
  );
}






















