import React from 'react';

interface FooterLink {
  label: string;
  href: string;
}

interface FooterProps {
  companyName: string;
  version?: string;
  links?: Array<FooterLink>;
}

const Footer: React.FC<FooterProps> = ({
  companyName,
  version,
  links = [],
}) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="flex flex-col items-center justify-center h-16 text-sm text-gray-500 px-4">
      <p className="mb-1">
        &copy; {currentYear} Webdyn. All rights reserved.
        {version && <span className="ml-2 text-gray-400">v{version}</span>}
      </p>
    
    </footer>
  );
};

export default Footer;