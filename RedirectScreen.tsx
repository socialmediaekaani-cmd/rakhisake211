import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="w-full border-b border-black/10 bg-white/95 backdrop-blur-md px-4 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between z-20 shrink-0 shadow-xs">
      <div className="flex items-center gap-3">
        <a href="https://www.ekaani.com" target="_blank" rel="noopener noreferrer" className="flex items-center">
          <img
            src="https://cdn.shopify.com/s/files/1/0748/5014/0446/files/Layer_x0020_1_83f4e6f8-cf11-4a6c-9d21-9bb72e6775d8.svg?v=1683268225"
            alt="Ekaani"
            className="h-6 sm:h-7 w-auto object-contain"
          />
        </a>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-[10px] sm:text-xs font-semibold tracking-wider px-2.5 py-1 rounded bg-[#F37021] text-white uppercase">
          Rakhi Sale • UPTO 30% Off
        </span>
      </div>
    </header>
  );
};
