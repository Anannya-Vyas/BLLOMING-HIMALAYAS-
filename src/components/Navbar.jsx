import React, { useState } from 'react';
import { Compass, Menu, Sparkles, X } from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'atlas', label: 'Flora Atlas' },
  { id: 'map', label: 'Geo Explorer' },
  { id: 'observatory', label: 'Data Observatory' },
  { id: 'calendar', label: 'Bloom Calendar' },
  { id: 'contribute', label: 'Contribute' },
  { id: 'about', label: 'About' },
];

export default function Navbar({ activeSection, onNavigate, onOpenChat }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (id) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#C7D5C0]/60 bg-[#F7F5EC]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="group flex items-center gap-3 text-left focus:outline-none"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#163B2D] text-[#F7F5EC] shadow-sm transition-transform duration-300 group-hover:scale-105">
            <Compass className="h-5 w-5 text-[#C7D5C0]" />
          </span>
          <div>
            <span className="block font-editorial text-xl font-bold tracking-tight text-[#163B2D] leading-none">
              Blooming Himalayas
            </span>
            <span className="mt-0.5 block text-[11px] font-medium uppercase tracking-[0.16em] text-[#426B4F]">
              Digital Flora Atlas
            </span>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-[#163B2D] text-[#F7F5EC] shadow-sm'
                    : 'text-[#163B2D]/80 hover:bg-[#C7D5C0]/40 hover:text-[#163B2D]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenChat}
            className="inline-flex items-center gap-2 rounded-full border border-[#426B4F]/30 bg-[#163B2D] px-3.5 py-1.5 text-xs sm:text-sm font-medium text-[#F7F5EC] shadow-sm transition hover:bg-[#426B4F]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#DDA8A8]" />
            <span>Ask Sharco</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg border border-[#C7D5C0] p-2 text-[#163B2D] lg:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#C7D5C0]/60 bg-[#F7F5EC] px-4 py-3 lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`rounded-xl px-4 py-2.5 text-left text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#163B2D] text-[#F7F5EC]'
                      : 'text-[#163B2D] hover:bg-[#C7D5C0]/35'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
