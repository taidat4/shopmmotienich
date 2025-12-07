"use client";
import { useEffect } from 'react';

export default function DarkModeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const applyDarkMode = () => {
      const isDark = document.documentElement.classList.contains('dark');
      const root = document.documentElement;
      
      if (isDark) {
        // Force apply dark mode styles
        root.style.setProperty('--tw-bg-opacity', '1');
        root.style.setProperty('color-scheme', 'dark');
        
        // Apply to all elements with bg-white
        const whiteElements = document.querySelectorAll('[class*="bg-white"]');
        whiteElements.forEach((el: Element) => {
          (el as HTMLElement).style.backgroundColor = '#1e293b';
        });
        
        // Apply to main background
        const mainBg = document.querySelector('[class*="bg-\\[#F0F2F5\\]"]');
        if (mainBg) {
          (mainBg as HTMLElement).style.backgroundColor = '#0f172a';
        }
      } else {
        // Reset to light mode
        root.style.removeProperty('--tw-bg-opacity');
        root.style.removeProperty('color-scheme');
        
        // Reset all elements with bg-white
        const whiteElements = document.querySelectorAll('[class*="bg-white"]');
        whiteElements.forEach((el: Element) => {
          (el as HTMLElement).style.backgroundColor = '';
        });
        
        // Reset main background
        const mainBg = document.querySelector('[class*="bg-\\[#F0F2F5\\]"]');
        if (mainBg) {
          (mainBg as HTMLElement).style.backgroundColor = '';
        }
      }
      
      // Trigger re-render for Sidebar
      window.dispatchEvent(new CustomEvent('darkmodechange', { detail: { isDark } }));
    };
    
    // Apply on mount
    applyDarkMode();
    
    // Listen for theme changes
    window.addEventListener('themechange', applyDarkMode);
    
    // Watch for class changes
    const observer = new MutationObserver(applyDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });
    
    return () => {
      window.removeEventListener('themechange', applyDarkMode);
      observer.disconnect();
    };
  }, []);
  
  return <>{children}</>;
}
