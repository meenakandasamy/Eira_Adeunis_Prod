import React, { useEffect } from 'react';
import { toast } from 'sonner';

interface FooterProps {
  footerNote: string;
}

const Footer: React.FC<FooterProps> = ({ footerNote }) => {
  useEffect(() => {
    if (footerNote) {
      toast.success(footerNote);
    }
  }, [footerNote]);

  return (
    <div className="flex flex-col items-center justify-center h-16 text-sm text-gray-500 px-4">
      {footerNote}
    </div>
  );
};

export default Footer;
