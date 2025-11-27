import { useState, useEffect } from 'react';

export function useSidebar() {
  const [isOpen, setIsOpen] = useState(() => {
    // Start open on desktop, closed on mobile
    return typeof window !== 'undefined' ? window.innerWidth >= 1024 : false;
  });

  // Handle body scroll when sidebar is open on mobile
  useEffect(() => {
    const handleResize = () => {
      // Auto-close sidebar on mobile if it was open on desktop
      if (window.innerWidth < 1024 && isOpen) {
        setIsOpen(false);
      }
      // Auto-open sidebar on desktop if it was closed on mobile
      if (window.innerWidth >= 1024 && !isOpen) {
        setIsOpen(true);
      }
    };

    // Add/remove body class for scroll prevention
    if (isOpen && window.innerWidth < 1024) {
      document.body.classList.add('sidebar-open');
    } else {
      document.body.classList.remove('sidebar-open');
    }

    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
      document.body.classList.remove('sidebar-open');
    };
  }, [isOpen]);

  const toggleSidebar = () => setIsOpen(prev => !prev);
  const closeSidebar = () => setIsOpen(false);
  const openSidebar = () => setIsOpen(true);

  return {
    isOpen,
    setIsOpen,
    toggleSidebar,
    closeSidebar,
    openSidebar
  };
} 