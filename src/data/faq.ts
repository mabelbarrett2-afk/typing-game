export interface FaqItem {
  id: string;
  category:
    | 'Getting Started'
    | 'Typing Lessons'
    | 'Practice and Tests'
    | 'Gaming Zone'
    | 'Progress and Achievements'
    | 'Language and Accessibility'
    | 'Local Data and Privacy';
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'no-account',
    category: 'Getting Started',
    question: 'Can I use GlobalType Academy without an account?',
    answer:
      'Yes. GlobalType Academy is guest-only and local-first. You do not need to register, create a password, or sign in to access any lesson, timed test, or 3D typing game.',
  },
  {
    id: 'wpm-formula',
    category: 'Practice and Tests',
    question: 'How is WPM calculated?',
    answer:
      'WPM uses the standard 5-character word formula: (correct characters / 5) / active elapsed minutes. Paused time is excluded from active elapsed minutes, and Accuracy equals (correct characters / total typed characters) × 100.',
  },
  {
    id: 'where-saved',
    category: 'Local Data and Privacy',
    question: 'Where is my progress saved?',
    answer:
      'Your preferences and optional display name are saved in browser localStorage, while your completed lessons, practice sessions, test scores, game records, and unlocked achievements are stored in browser IndexedDB on your device. You can also optionally back up or restore your progress file with Google Drive on the Privacy page.',
  },
  {
    id: 'change-language',
    category: 'Language and Accessibility',
    question: 'How do I change language and text direction?',
    answer:
      'Open Language Selection (/language) or Language & Keyboard Settings (/settings/language). Selecting Urdu or Arabic switches the interface layout to right-to-left (RTL), while your typing prompt language can be chosen independently.',
  },
  {
    id: 'pause-game',
    category: 'Gaming Zone',
    question: 'How do I pause a game or adjust graphics quality?',
    answer:
      'Press Escape or click the Pause button in the top HUD corner of any 3D game to freeze both gameplay and the active timer. You can adjust Low, Medium, or High graphics quality in Accessibility & Game Graphics settings.',
  },
  {
    id: 'lesson-completion',
    category: 'Typing Lessons',
    question: 'When is a typing lesson marked completed?',
    answer:
      'Opening a lesson overview does not mark it complete. A lesson completes only after you finish all its practice steps while meeting the minimum accuracy and WPM goals for each step.',
  },
  {
    id: 'daily-goal-counting',
    category: 'Progress and Achievements',
    question: 'Do 3D games count toward my Daily Practice Goal?',
    answer:
      'No. Daily practice goals (5, 10, 15, or 20 minutes) count active time spent in lessons, free practice, and timed typing tests. Game time is tracked and displayed separately in Progress Overview.',
  },
];
