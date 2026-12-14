import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  BarChart3,
  BookOpen,
  Gamepad2,
  Globe,
  HelpCircle,
  Home,
  Keyboard,
  Menu,
  Settings,
  ShieldCheck,
  Timer,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getLanguageMeta } from '../data/languages';

const DISTRACTION_FREE_PATHS = [
  '/tests/active',
  '/games/car-racing',
  '/games/subway-runner',
  '/games/falling-words',
  '/games/space-shooter',
  '/games/adventure',
  '/games/rhythm',
  '/games/60-second',
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { settings, storageWarning, tr } = useApp();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isDistractionFree = DISTRACTION_FREE_PATHS.some((p) => location.pathname === p);
  const langMeta = getLanguageMeta(settings.interfaceLanguage);

  if (isDistractionFree) {
    return (
      <div className="min-h-screen bg-[#0B1228] text-white">
        {storageWarning && (
          <div
            role="alert"
            className="bg-[#FFB547] text-[#291800] px-4 py-2 text-xs font-semibold flex items-center justify-center gap-2"
          >
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{storageWarning}</span>
          </div>
        )}
        {children}
      </div>
    );
  }

  const desktopLinks = [
    { to: '/lessons', label: tr('nav.learn') },
    { to: '/practice', label: tr('nav.practice') },
    { to: '/tests', label: tr('nav.tests') },
    { to: '/games', label: tr('nav.games') },
    { to: '/progress', label: tr('nav.progress') },
  ];

  const mobileTabs = [
    { to: '/dashboard', label: tr('nav.dashboard'), icon: Home },
    { to: '/lessons', label: tr('nav.learn'), icon: BookOpen },
    { to: '/practice', label: tr('nav.practice'), icon: Keyboard },
    { to: '/games', label: tr('nav.games'), icon: Gamepad2 },
    { to: '/progress', label: tr('nav.progress'), icon: BarChart3 },
  ];

  const isGamesHub = location.pathname === '/games' || location.pathname === '/games/results';

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors ${
        isGamesHub
          ? 'bg-[#0B1228] text-white'
          : 'bg-[#F5F7FC] dark:bg-[#0B1228] text-[#18233F] dark:text-[#F3F6FF]'
      }`}
    >
      {/* 3-Zone Top Bar */}
      <header
        className={`sticky top-0 z-30 border-b ${
          isGamesHub
            ? 'bg-[#0B1228]/95 border-[#2A375E] text-white'
            : 'bg-white/95 dark:bg-[#172344]/95 border-[#E4E9F2] dark:border-[#2A375E]'
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <Link
            to="/"
            className="text-lg font-bold tracking-tight whitespace-nowrap shrink-0 flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-[#3157D5] rounded-md px-1"
          >
            <span className="text-[#3157D5] dark:text-[#6A89FF]">GlobalType</span>
            <span>Academy</span>
          </Link>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {desktopLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    isActive
                      ? 'border-[#3157D5] text-[#3157D5] dark:text-[#6A89FF] dark:border-[#6A89FF] font-semibold'
                      : isGamesHub
                        ? 'border-transparent text-[#A4AAC7] hover:text-white'
                        : 'border-transparent text-[#5B657C] dark:text-[#A4AAC7] hover:text-[#18233F] dark:hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: 1 primary action on desktop, compact menu trigger on mobile */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/settings"
              className={`hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#3157D5] ${
                isGamesHub
                  ? 'bg-[#3157D5] text-white hover:bg-[#2748B8]'
                  : 'bg-[#101B3D] text-white hover:bg-[#1B2B5C] dark:bg-[#3157D5] dark:hover:bg-[#2748B8]'
              }`}
            >
              <Settings className="w-4 h-4 shrink-0" />
              <span>{tr('nav.settings')}</span>
            </Link>

            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border border-[#E4E9F2] dark:border-[#3B4569]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer for Secondary Routes */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E4E9F2] dark:border-[#2A375E] bg-white dark:bg-[#172344] px-4 py-3 space-y-1">
            {[
              { to: '/', label: 'Home', icon: Home },
              { to: '/tests', label: tr('nav.tests'), icon: Timer },
              { to: '/achievements', label: 'Achievements', icon: Award },
              { to: '/language', label: `Language (${langMeta.nativeName})`, icon: Globe },
              { to: '/settings', label: tr('nav.settings'), icon: Settings },
              { to: '/help', label: 'Help & FAQ', icon: HelpCircle },
              { to: '/privacy', label: 'Privacy & Local Data', icon: ShieldCheck },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium hover:bg-[#F5F7FC] dark:hover:bg-[#242F51]"
                >
                  <Icon className="w-4 h-4 text-[#3157D5] dark:text-[#6A89FF]" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        )}
      </header>

      {storageWarning && (
        <div
          role="alert"
          className="bg-[#FFEEDD] text-[#291800] border-b border-[#FFB547] px-4 py-2.5 text-sm font-medium flex items-center justify-center gap-2"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 text-[#9A5B00]" />
          <span>{storageWarning}</span>
        </div>
      )}

      <main className="flex-1 pb-20 md:pb-12">{children}</main>

      {/* Quiet Footer */}
      <footer
        className={`border-t text-sm ${
          isGamesHub
            ? 'bg-[#0B1228] border-[#2A375E] text-[#A4AAC7]'
            : 'bg-white dark:bg-[#172344] border-[#E4E9F2] dark:border-[#2A375E] text-[#5B657C] dark:text-[#A4AAC7]'
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-semibold text-[#18233F] dark:text-white">GlobalType Academy</p>
            <p className="text-xs">
              Free typing education &amp; 3D practice games · {tr('local.savedNote')}
            </p>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-5 text-xs font-medium">
            <Link to="/dashboard" className="hover:underline">
              {tr('nav.dashboard')}
            </Link>
            <Link to="/language" className="hover:underline">
              Language ({langMeta.nativeName})
            </Link>
            <Link to="/daily-goals" className="hover:underline">
              Daily Goals
            </Link>
            <Link to="/history" className="hover:underline">
              History
            </Link>
            <Link to="/help" className="hover:underline">
              Help
            </Link>
            <Link to="/about" className="hover:underline">
              About
            </Link>
            <Link to="/privacy" className="hover:underline">
              Privacy &amp; Data
            </Link>
          </nav>
        </div>
      </footer>

      {/* Mobile Bottom Navigation (compact <= 64px, under 15% of 844px viewport) */}
      <nav
        aria-label="Mobile quick navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-white/95 dark:bg-[#172344]/95 border-t border-[#E4E9F2] dark:border-[#2A375E] grid grid-cols-5"
      >
        {mobileTabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
                  isActive
                    ? 'text-[#3157D5] dark:text-[#6A89FF]'
                    : 'text-[#5B657C] dark:text-[#A4AAC7]'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span className="truncate max-w-[68px]">{tab.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
