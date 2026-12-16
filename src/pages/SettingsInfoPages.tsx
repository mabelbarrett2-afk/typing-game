import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronDown,
  Cloud,
  Download,
  Globe,
  HelpCircle,
  Loader2,
  LogOut,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { useApp } from '../context/AppContext';
import { LANGUAGES, getLanguageMeta } from '../data/languages';
import { FAQ_ITEMS } from '../data/faq';
import { exportAppData } from '../services/storage';
import {
  deleteDriveBackup,
  getCachedDriveToken,
  initDriveAuth,
  listDriveBackups,
  loadBackupFromDrive,
  saveBackupToDrive,
  signInWithGoogleDrive,
  signOutGoogleDrive,
  type DriveBackupFile,
} from '../services/googleDrive';
import { AdSlot } from '../components/AdSlot';
import { ConfirmDialog } from '../components/ConfirmDialog';
import type { GraphicsQuality, KeyboardLayout, LanguageCode, PracticeMode, ThemeMode } from '../types';

/* Screen 25: General Settings (/settings) */
export function GeneralSettingsPage() {
  const { profile, settings, updateProfile, updateSettings, lastSaveNotice, wipeAllData } = useApp();
  const [nameInput, setNameInput] = useState(profile?.displayName ?? '');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ displayName: nameInput.trim().slice(0, 40) || undefined });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#101B3D] dark:text-white">General Settings</h1>
          <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7]">
            Manage your device-local profile, appearance, and default learning preferences.
          </p>
        </div>
        {lastSaveNotice && (
          <span className="text-xs font-semibold text-[#1F8A66] dark:text-[#35C99A]">
            {lastSaveNotice}
          </span>
        )}
      </div>

      {/* Settings Sub-navigation */}
      <div className="flex flex-wrap gap-2">
        <Link
          to="/settings"
          className="px-4 py-2 rounded-xl bg-[#3157D5] text-white text-xs font-semibold"
        >
          General
        </Link>
        <Link
          to="/settings/language"
          className="px-4 py-2 rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-white dark:bg-[#172344] text-xs font-semibold"
        >
          Language &amp; Keyboard
        </Link>
        <Link
          to="/settings/accessibility"
          className="px-4 py-2 rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-white dark:bg-[#172344] text-xs font-semibold"
        >
          Accessibility &amp; Game Graphics
        </Link>
        <Link
          to="/privacy"
          className="px-4 py-2 rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-white dark:bg-[#172344] text-xs font-semibold"
        >
          Privacy &amp; Google Drive Backup
        </Link>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-6 space-y-6">
        <form onSubmit={handleSaveName} className="space-y-2">
          <label htmlFor="settings-display-name" className="block text-sm font-semibold">
            Local Display Name (optional)
          </label>
          <div className="flex gap-2">
            <input
              id="settings-display-name"
              type="text"
              maxLength={40}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Anonymous Learner"
              className="flex-1 rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-[#F5F7FC] dark:bg-[#0B1228] px-4 py-2.5 text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-[#3157D5] text-white text-sm font-semibold"
            >
              Save Name
            </button>
          </div>
        </form>

        <div className="space-y-2">
          <span className="block text-sm font-semibold">Daily Practice Goal</span>
          <div className="grid grid-cols-4 gap-2.5">
            {([5, 10, 15, 20] as const).map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => updateSettings({ dailyPracticeGoalMinutes: mins })}
                className={`py-2.5 rounded-xl border text-sm font-mono-num font-semibold ${
                  settings.dailyPracticeGoalMinutes === mins
                    ? 'bg-[#3157D5] text-white border-[#3157D5]'
                    : 'bg-[#F5F7FC] dark:bg-[#0B1228] border-[#E4E9F2] dark:border-[#3B4569]'
                }`}
              >
                {mins} min
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <span className="block text-sm font-semibold">Theme Appearance</span>
            <div className="grid grid-cols-3 gap-2">
              {(['light', 'dark', 'system'] as ThemeMode[]).map((theme) => (
                <button
                  key={theme}
                  type="button"
                  onClick={() => updateSettings({ theme })}
                  className={`py-2 rounded-xl border text-xs font-semibold capitalize ${
                    settings.theme === theme
                      ? 'bg-[#3157D5] text-white border-[#3157D5]'
                      : 'bg-[#F5F7FC] dark:bg-[#0B1228] border-[#E4E9F2] dark:border-[#3B4569]'
                  }`}
                >
                  {theme}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-semibold">Default Practice Mode</span>
            <div className="grid grid-cols-3 gap-2">
              {(['words', 'sentences', 'paragraph'] as PracticeMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => updateSettings({ defaultPracticeMode: mode })}
                  className={`py-2 rounded-xl border text-xs font-semibold capitalize ${
                    settings.defaultPracticeMode === mode
                      ? 'bg-[#3157D5] text-white border-[#3157D5]'
                      : 'bg-[#F5F7FC] dark:bg-[#0B1228] border-[#E4E9F2] dark:border-[#3B4569]'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#E4E9F2] dark:border-[#2A375E] flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-[#E45B68]">Reset Local Data</p>
            <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">
              Removes all GlobalType Academy settings, lessons, and history from this device.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="px-4 py-2 rounded-xl border border-[#E45B68] text-[#E45B68] text-xs font-semibold hover:bg-[#FFEDEC]"
          >
            Clear All Local Data
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmResetOpen}
        title="Clear all GlobalType Academy data?"
        description="This permanently removes your profile, settings, lessons, practice history, and game scores from this browser."
        confirmLabel="Clear Everything"
        destructive
        onCancel={() => setConfirmResetOpen(false)}
        onConfirm={async () => {
          await wipeAllData();
          setNameInput('');
          setConfirmResetOpen(false);
        }}
      />
    </div>
  );
}

/* Screen 26: Language & Keyboard Settings (/settings/language) */
export function LanguageSettingsPage() {
  const { settings, updateSettings } = useApp();
  const uiMeta = getLanguageMeta(settings.interfaceLanguage);
  const contentMeta = getLanguageMeta(settings.contentLanguage);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#101B3D] dark:text-white">
          Language &amp; Keyboard Settings
        </h1>
        <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7]">
          Interface direction (RTL for Urdu/Arabic) and typing prompt language can be set independently.
        </p>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-6 space-y-6">
        <div className="space-y-3">
          <h2 className="text-base font-bold">Interface Language (10 Languages)</h2>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => updateSettings({ interfaceLanguage: lang.code })}
                className={`text-start rounded-xl border px-4 py-3 flex items-center justify-between ${
                  settings.interfaceLanguage === lang.code
                    ? 'border-[#3157D5] bg-[#EEF0FF] dark:bg-[#242F51]'
                    : 'border-[#E4E9F2] dark:border-[#3B4569]'
                }`}
              >
                <span className="text-sm font-semibold">
                  {lang.nativeName} ({lang.englishName})
                </span>
                <span className="text-xs font-mono-num text-[#5B657C] dark:text-[#A4AAC7]">
                  {lang.dir.toUpperCase()}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-[#E4E9F2] dark:border-[#2A375E]">
          <div className="space-y-2">
            <label htmlFor="settings-content-lang" className="block text-sm font-semibold">
              Default Practice Prompt Language
            </label>
            <select
              id="settings-content-lang"
              value={settings.contentLanguage}
              onChange={(e) =>
                updateSettings({ contentLanguage: e.target.value as LanguageCode })
              }
              className="w-full rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-[#F5F7FC] dark:bg-[#0B1228] px-3 py-2.5 text-sm font-semibold"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} ({l.dir.toUpperCase()})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="settings-kbd-layout" className="block text-sm font-semibold">
              Keyboard Layout Preference
            </label>
            <select
              id="settings-kbd-layout"
              value={settings.contentLanguage === 'ur' ? 'phonetic' : settings.keyboardLayout}
              disabled={settings.contentLanguage === 'ur'}
              onChange={(e) =>
                updateSettings({ keyboardLayout: e.target.value as KeyboardLayout })
              }
              className="w-full rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-[#F5F7FC] dark:bg-[#0B1228] px-3 py-2.5 text-sm font-semibold"
            >
              <option value="qwerty">QWERTY (International Standard)</option>
              <option value="azerty">AZERTY</option>
              <option value="qwertz">QWERTZ</option>
              <option value="phonetic">Urdu Phonetic (CRULP v1.2)</option>
            </select>
          </div>
        </div>

        {settings.contentLanguage === 'ur' && (
          <p className="text-xs leading-relaxed text-[#5B657C] dark:text-[#A4AAC7]">
            Urdu Phonetic guide uses the CRULP key map. Enable the same Urdu input layout in Windows and press Win + Space to switch languages; this website cannot change your operating-system input method.
            {' '}<a href="https://www.cle.org.pk/software/localization/keyboards/CLEphonetickbv1.2.html" target="_blank" rel="noreferrer" className="font-semibold text-[#3157D5] underline dark:text-[#6A89FF]">Official CRULP installation guide</a>.
          </p>
        )}

        <div
          dir={contentMeta.dir}
          className="rounded-xl bg-[#F5F7FC] dark:bg-[#0B1228] border border-[#E4E9F2] dark:border-[#3B4569] p-4 space-y-1"
        >
          <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7] flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-[#3157D5]" />
            <span>
              UI: {uiMeta.englishName} ({uiMeta.dir.toUpperCase()}) · Content: {contentMeta.englishName} ({contentMeta.dir.toUpperCase()})
            </span>
          </p>
          <p className="text-base font-medium">{contentMeta.samplePreview}</p>
        </div>
      </div>
    </div>
  );
}

/* Screen 27: Accessibility & Game Graphics (/settings/accessibility) */
export function AccessibilitySettingsPage() {
  const { settings, updateSettings } = useApp();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#101B3D] dark:text-white">
          Accessibility &amp; Game Graphics
        </h1>
        <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7]">
          Changes apply immediately across all reading, typing, and 3D game screens.
        </p>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-6 space-y-6">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <span className="block text-sm font-semibold">Text Size</span>
            <div className="grid grid-cols-2 gap-2">
              {(['standard', 'large'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => updateSettings({ textSize: sz })}
                  className={`py-2.5 rounded-xl border text-sm font-semibold capitalize ${
                    settings.textSize === sz
                      ? 'bg-[#3157D5] text-white border-[#3157D5]'
                      : 'bg-[#F5F7FC] dark:bg-[#0B1228] border-[#E4E9F2] dark:border-[#3B4569]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-semibold">3D Game Graphics Quality</span>
            <div className="grid grid-cols-3 gap-2">
              {(['low', 'medium', 'high'] as GraphicsQuality[]).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => updateSettings({ graphicsQuality: q })}
                  className={`py-2.5 rounded-xl border text-sm font-semibold capitalize ${
                    settings.graphicsQuality === q
                      ? 'bg-[#3157D5] text-white border-[#3157D5]'
                      : 'bg-[#F5F7FC] dark:bg-[#0B1228] border-[#E4E9F2] dark:border-[#3B4569]'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
            <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">
              Low reduces pixel density and shadows to improve performance on older devices.
            </p>
          </div>
        </div>

        <div className="divide-y divide-[#E4E9F2] dark:divide-[#2A375E]">
          {[
            {
              key: 'highContrast' as const,
              label: 'High Contrast Mode',
              desc: 'Strengthens border and text contrast across cards, inputs, and prompts.',
            },
            {
              key: 'reducedMotion' as const,
              label: 'Reduced Motion',
              desc: 'Minimizes UI transitions and lowers 3D camera sway and motion intensity.',
            },
            {
              key: 'soundEffectsEnabled' as const,
              label: 'Sound Effects',
              desc: 'Synthesized keystroke and completion cues (games remain playable silently).',
            },
            {
              key: 'musicEnabled' as const,
              label: 'Ambient Game Audio Pulse',
              desc: 'Subtle procedural background pulse inside 3D game sessions.',
            },
          ].map((toggle) => (
            <div key={toggle.key} className="py-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold">{toggle.label}</p>
                <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">{toggle.desc}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-label={toggle.label}
                aria-checked={settings[toggle.key]}
                onClick={() => updateSettings({ [toggle.key]: !settings[toggle.key] })}
                className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${
                  settings[toggle.key] ? 'bg-[#3157D5]' : 'bg-[#CBD4E6] dark:bg-[#3B4569]'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                    settings[toggle.key] ? 'translate-x-5 rtl:-translate-x-5' : ''
                  }`}
                />
              </button>
            </div>
          ))}
        </div>

        {/* Preview */}
        <div className="rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-[#F5F7FC] dark:bg-[#0B1228] p-4 space-y-1">
          <p className="text-xs font-semibold text-[#5B657C] dark:text-[#A4AAC7]">
            Readability Preview ({settings.textSize} text · {settings.highContrast ? 'High Contrast' : 'Standard Contrast'})
          </p>
          <p className="font-mono-num text-base">
            Clear typography keeps long typing sessions comfortable.
          </p>
        </div>
      </div>
    </div>
  );
}

function renderInlineMarkdown(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#101B3D] dark:text-white">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-[#E4E9F2] dark:bg-[#172344] font-mono-num text-xs text-[#3157D5] dark:text-[#26C6DA]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      return <em key={idx}>{token.slice(1, -1)}</em>;
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

function renderCoachMarkdown(markdown: string): React.ReactNode[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: React.ReactNode[] = [];
  let bulletBuffer: string[] = [];
  let orderedBuffer: string[] = [];
  let keyIdx = 0;

  const flushLists = () => {
    if (bulletBuffer.length > 0) {
      blocks.push(
        <ul key={`ul-${keyIdx++}`} className="list-disc ps-5 space-y-1.5">
          {bulletBuffer.map((item, idx) => (
            <li key={idx}>{renderInlineMarkdown(item)}</li>
          ))}
        </ul>
      );
      bulletBuffer = [];
    }
    if (orderedBuffer.length > 0) {
      blocks.push(
        <ol key={`ol-${keyIdx++}`} className="list-decimal ps-5 space-y-1.5">
          {orderedBuffer.map((item, idx) => (
            <li key={idx}>{renderInlineMarkdown(item)}</li>
          ))}
        </ol>
      );
      orderedBuffer = [];
    }
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushLists();
      continue;
    }
    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      flushLists();
      blocks.push(<hr key={`hr-${keyIdx++}`} className="border-[#E4E9F2] dark:border-[#3B4569]" />);
      continue;
    }
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      flushLists();
      const level = headingMatch[1].length;
      const content = renderInlineMarkdown(headingMatch[2]);
      if (level <= 2) {
        blocks.push(
          <h3 key={`h-${keyIdx++}`} className="text-base font-bold text-[#101B3D] dark:text-white pt-1">
            {content}
          </h3>
        );
      } else {
        blocks.push(
          <h4 key={`h-${keyIdx++}`} className="text-sm font-bold text-[#3157D5] dark:text-[#26C6DA] pt-1">
            {content}
          </h4>
        );
      }
      continue;
    }
    const bulletMatch = trimmed.match(/^[-*]\s+(.+)$/);
    if (bulletMatch) {
      if (orderedBuffer.length > 0) flushLists();
      bulletBuffer.push(bulletMatch[1]);
      continue;
    }
    const orderedMatch = trimmed.match(/^\d+\.\s+(.+)$/);
    if (orderedMatch) {
      if (bulletBuffer.length > 0) flushLists();
      orderedBuffer.push(orderedMatch[1]);
      continue;
    }
    flushLists();
    blocks.push(<p key={`p-${keyIdx++}`}>{renderInlineMarkdown(trimmed)}</p>);
  }
  flushLists();
  return blocks;
}

/* Screen 28: Help Center & FAQ (/help) + High-Thinking AI Typing Coach */
export function HelpCenterPage() {
  const { summary, typingSessions, settings } = useApp();
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  // Gemini High-Thinking Typing Coach state
  const [coachQuestion, setCoachQuestion] = useState('');
  const [coachAnswer, setCoachAnswer] = useState<string | null>(null);
  const [coachError, setCoachError] = useState<string | null>(null);
  const [coachLoading, setCoachLoading] = useState(false);

  const filteredFaq = FAQ_ITEMS.filter(
    (f) =>
      f.question.toLowerCase().includes(search.toLowerCase()) ||
      f.answer.toLowerCase().includes(search.toLowerCase()) ||
      f.category.toLowerCase().includes(search.toLowerCase())
  );

  const askCoach = async (e: React.FormEvent) => {
    e.preventDefault();
    if (coachQuestion.trim().length < 2) return;
    setCoachLoading(true);
    setCoachError(null);
    setCoachAnswer(null);
    try {
      const res = await fetch('/api/coach/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: coachQuestion.trim(),
          language: settings.interfaceLanguage,
          summary: {
            currentWpm: Math.round(summary.currentWpm),
            bestWpm: Math.round(summary.bestWpm),
            weightedAccuracy: Math.round(summary.weightedAccuracy),
            sessionsCompleted: typingSessions.length,
          },
        }),
      });
      const data = (await res.json()) as { answer?: string; error?: string };
      if (!res.ok) {
        setCoachError(data.error ?? 'Typing Coach could not complete this request.');
      } else {
        setCoachAnswer(data.answer ?? '');
      }
    } catch {
      setCoachError('Network error while contacting the Typing Coach service.');
    } finally {
      setCoachLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-[#101B3D] dark:text-white">Help Center &amp; FAQ</h1>
        <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7]">
          Find answers about typing metrics, lessons, 3D games, and device-local saving.
        </p>
      </div>

      {/* Typing Coach with High-Thinking Reasoning */}
      <section className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EEF0FF] dark:bg-[#242F51] text-[#3157D5] dark:text-[#26C6DA] flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold">Typing Coach Diagnostic Q&amp;A</h2>
            <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">
              Ask a detailed question about posture, speed plateaus, or custom practice routines based on your local stats.
            </p>
          </div>
        </div>

        <form onSubmit={askCoach} className="space-y-3">
          <label htmlFor="coach-question" className="sr-only">
            Ask the Typing Coach
          </label>
          <textarea
            id="coach-question"
            rows={2}
            value={coachQuestion}
            onChange={(e) => setCoachQuestion(e.target.value)}
            placeholder="e.g. How can I break past 45 WPM without hurting my accuracy on punctuation?"
            className="w-full rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-[#F5F7FC] dark:bg-[#0B1228] px-4 py-3 text-sm outline-none focus:border-[#3157D5]"
          />
          <button
            type="submit"
            disabled={coachLoading || coachQuestion.trim().length < 2}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3157D5] hover:bg-[#2646b3] text-white text-sm font-semibold disabled:opacity-50"
          >
            {coachLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{coachLoading ? 'Analyzing...' : 'Ask Typing Coach'}</span>
          </button>
        </form>

        {coachError && (
          <div role="alert" className="rounded-xl bg-[#FFEDEC] text-[#40000C] p-4 text-xs font-medium">
            {coachError}
          </div>
        )}
        {coachAnswer && (
          <div
            data-testid="coach-answer"
            className="rounded-xl bg-[#F5F7FC] dark:bg-[#0B1228] border border-[#E4E9F2] dark:border-[#3B4569] p-5 text-sm leading-relaxed space-y-2.5 text-[#18233F] dark:text-[#E2E8F8]"
          >
            {renderCoachMarkdown(coachAnswer)}
          </div>
        )}
      </section>

      {/* Searchable FAQ */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#68738A] absolute start-4 top-1/2 -translate-y-1/2" />
          <label htmlFor="faq-search" className="sr-only">
            Search FAQ
          </label>
          <input
            id="faq-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search help articles (e.g. WPM, RTL, pause, backup)..."
            className="w-full rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-white dark:bg-[#172344] ps-11 pe-4 py-3 text-sm outline-none focus:border-[#3157D5]"
          />
        </div>

        <div className="space-y-2.5">
          {filteredFaq.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="w-full text-start px-5 py-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">{item.category}</p>
                    <p className="text-sm font-bold">{item.question}</p>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-[#5B657C] dark:text-[#A4AAC7] leading-relaxed border-t border-[#E4E9F2] dark:border-[#2A375E] pt-3">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
          {filteredFaq.length === 0 && (
            <div className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-6 text-center text-sm text-[#5B657C]">
              <HelpCircle className="w-6 h-6 mx-auto mb-2 text-[#3157D5]" />
              No help articles matched your query.
            </div>
          )}
        </div>
      </div>

      <AdSlot placement="help-center-lower" />
    </div>
  );
}

/* Screen 29: About GlobalType Academy (/about) */
export function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#3157D5] dark:text-[#26C6DA]">
          About GlobalType Academy
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#101B3D] dark:text-white">
          Free, focused typing education for international learners
        </h1>
        <p className="text-base text-[#5B657C] dark:text-[#A4AAC7] leading-relaxed">
          GlobalType Academy brings together structured keyboard lessons, open practice, timed typing tests, and seven original 3D typing games—all accessible immediately without creating an account.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        {[
          {
            title: 'Accessible Learning',
            body: 'Supports 10 interface languages including full RTL switching for Urdu and Arabic, text-size scaling, high contrast, and reduced-motion preferences.',
          },
          {
            title: 'Consistent Measurement',
            body: 'Applies one canonical WPM and weighted accuracy calculation across lessons, practice, tests, analytics, and 3D games.',
          },
          {
            title: 'Focused Practice',
            body: 'Timed tests and active games remove distracting navigation and keep advertising completely away from inputs and timers.',
          },
          {
            title: 'Learner Privacy',
            body: 'Your display name, settings, and session records stay on your browser device, with optional JSON export or Google Drive backup you control.',
          },
        ].map((card) => (
          <div
            key={card.title}
            className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-6 space-y-2"
          >
            <h2 className="text-lg font-bold">{card.title}</h2>
            <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7] leading-relaxed">{card.body}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          to="/lessons"
          className="px-5 py-3 rounded-xl bg-[#3157D5] text-white text-sm font-semibold"
        >
          Start Learning
        </Link>
        <Link
          to="/games"
          className="px-5 py-3 rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-white dark:bg-[#172344] text-sm font-semibold"
        >
          Explore Games
        </Link>
      </div>
    </div>
  );
}

/* Screen 30: Privacy & Local Data (/privacy) + Google Drive Backup/Restore */
export function PrivacyDataPage() {
  const { restoreFromEnvelope, wipeAllData, tr } = useApp();

  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  // Google Drive integration state
  const [driveUser, setDriveUser] = useState<User | null>(null);
  const [driveConnected, setDriveConnected] = useState<boolean>(() => Boolean(getCachedDriveToken()));
  const [driveFiles, setDriveFiles] = useState<DriveBackupFile[]>([]);
  const [driveBusy, setDriveBusy] = useState(false);
  const [driveConfirm, setDriveConfirm] = useState<{
    action: 'delete' | 'overwrite';
    file: DriveBackupFile;
  } | null>(null);

  useEffect(() => {
    const unsub = initDriveAuth(
      (user) => {
        setDriveUser(user);
        setDriveConnected(true);
      },
      () => {
        setDriveConnected(false);
      }
    );
    return () => unsub();
  }, []);

  const handleExportJson = async () => {
    setErrorMsg(null);
    const envelope = await exportAppData();
    const blob = new Blob([JSON.stringify(envelope, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `globaltype-academy-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Local backup JSON downloaded.');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    setStatusMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await restoreFromEnvelope(parsed, importMode);
      if (!res.ok) {
        setErrorMsg(res.error ?? 'Backup validation failed.');
      } else {
        setStatusMsg(
          `Restored ${res.counts?.typing ?? 0} typing sessions, ${res.counts?.games ?? 0} games, and ${res.counts?.lessons ?? 0} lessons (${importMode}).`
        );
      }
    } catch {
      setErrorMsg('Could not parse JSON backup file. Existing local data was left unchanged.');
    }
    e.target.value = '';
  };

  const refreshDriveFiles = async () => {
    setDriveBusy(true);
    setErrorMsg(null);
    try {
      const files = await listDriveBackups();
      setDriveFiles(files);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to read Google Drive backups.');
    } finally {
      setDriveBusy(false);
    }
  };

  const handleDriveSignIn = async () => {
    setDriveBusy(true);
    setErrorMsg(null);
    try {
      const { user } = await signInWithGoogleDrive();
      setDriveUser(user);
      setDriveConnected(true);
      const files = await listDriveBackups();
      setDriveFiles(files);
      setStatusMsg('Connected to Google Drive.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google sign-in cancelled or failed.');
    } finally {
      setDriveBusy(false);
    }
  };

  const handleDriveSaveNew = async () => {
    setDriveBusy(true);
    setErrorMsg(null);
    try {
      const envelope = await exportAppData();
      const created = await saveBackupToDrive(envelope);
      setStatusMsg(`Saved "${created.name}" to Google Drive.`);
      await refreshDriveFiles();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to upload backup to Google Drive.');
    } finally {
      setDriveBusy(false);
    }
  };

  const handleDriveRestore = async (file: DriveBackupFile) => {
    setDriveBusy(true);
    setErrorMsg(null);
    try {
      const raw = await loadBackupFromDrive(file.id);
      const res = await restoreFromEnvelope(raw, importMode);
      if (!res.ok) {
        setErrorMsg(res.error ?? 'Drive backup validation failed.');
      } else {
        setStatusMsg(`Restored backup from "${file.name}" (${importMode} mode).`);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to restore from Google Drive.');
    } finally {
      setDriveBusy(false);
    }
  };

  const executeConfirmedDriveAction = async () => {
    if (!driveConfirm) return;
    const { action, file } = driveConfirm;
    setDriveConfirm(null);
    setDriveBusy(true);
    setErrorMsg(null);
    try {
      if (action === 'delete') {
        await deleteDriveBackup(file.id);
        setStatusMsg(`Deleted "${file.name}" from Google Drive.`);
      } else {
        const envelope = await exportAppData();
        await saveBackupToDrive(envelope, file.id);
        setStatusMsg(`Updated "${file.name}" in Google Drive.`);
      }
      await refreshDriveFiles();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google Drive action failed.');
    } finally {
      setDriveBusy(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-semibold text-[#1F8A66] dark:text-[#35C99A] flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4" />
          <span>Local-First Architecture · {tr('local.savedNote')}</span>
        </p>
        <h1 className="text-3xl font-bold text-[#101B3D] dark:text-white">
          Privacy &amp; Local Data
        </h1>
      </div>

      {statusMsg && (
        <div role="status" className="rounded-xl bg-[#BCFFE1] text-[#002116] px-4 py-3 text-sm font-semibold">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div role="alert" className="rounded-xl bg-[#FFEDEC] text-[#40000C] px-4 py-3 text-sm font-semibold">
          {errorMsg}
        </div>
      )}

      {/* Local Data Explanation & Export/Import */}
      <section className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-6 space-y-5">
        <div className="space-y-2">
          <h2 className="text-lg font-bold">How Your Data Is Stored</h2>
          <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7] leading-relaxed">
            GlobalType Academy runs without a backend account. Your optional display name and settings are stored in browser <code className="font-mono-num">localStorage</code>, and your lesson progress, typing sessions, and 3D game scores are stored in browser <code className="font-mono-num">IndexedDB</code>. Clearing browser site data removes locally saved progress unless you export a backup.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[#E4E9F2] dark:border-[#2A375E]">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold">Import Policy:</span>
            {(['merge', 'replace'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setImportMode(m)}
                className={`px-3 py-1 rounded-lg border font-semibold capitalize ${
                  importMode === m
                    ? 'bg-[#3157D5] text-white border-[#3157D5]'
                    : 'border-[#E4E9F2] dark:border-[#3B4569]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#3157D5] text-white text-sm font-semibold"
          >
            <Download className="w-4 h-4" />
            <span>Export JSON Backup</span>
          </button>

          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] text-sm font-semibold cursor-pointer hover:bg-[#F5F7FC] dark:hover:bg-[#242F51]">
            <Upload className="w-4 h-4" />
            <span>Import JSON Backup</span>
            <input type="file" accept=".json,application/json" onChange={handleImportFile} className="hidden" />
          </label>

          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E45B68] text-[#E45B68] text-sm font-semibold hover:bg-[#FFEDEC]"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear Local Data</span>
          </button>
        </div>
      </section>

      {/* Optional Google Drive Backup & Restore */}
      <section className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Cloud className="w-5 h-5 text-[#3157D5] dark:text-[#26C6DA]" />
              <span>Optional Google Drive Backup</span>
            </h2>
            <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">
              Sign in with Google only if you want to save or restore GlobalType Academy backup files in your own Google Drive.
            </p>
          </div>

          {!driveConnected ? (
            <button
              type="button"
              onClick={handleDriveSignIn}
              disabled={driveBusy}
              className="gsi-material-button"
            >
              <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
              </svg>
              <span>Sign in with Google</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#1F8A66] dark:text-[#35C99A]">
                Connected ({driveUser?.email ?? 'Google Account'})
              </span>
              <button
                type="button"
                onClick={async () => {
                  await signOutGoogleDrive();
                  setDriveConnected(false);
                  setDriveUser(null);
                  setDriveFiles([]);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] text-xs font-semibold"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>

        {driveConnected && (
          <div className="space-y-4 pt-3 border-t border-[#E4E9F2] dark:border-[#2A375E]">
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                disabled={driveBusy}
                onClick={handleDriveSaveNew}
                className="px-4 py-2 rounded-xl bg-[#3157D5] text-white text-xs font-semibold disabled:opacity-50"
              >
                Save New Backup to Drive
              </button>
              <button
                type="button"
                disabled={driveBusy}
                onClick={refreshDriveFiles}
                className="px-4 py-2 rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] text-xs font-semibold disabled:opacity-50"
              >
                Refresh Drive Backups
              </button>
            </div>

            {driveFiles.length === 0 ? (
              <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">
                No GlobalType Academy backups found in Google Drive yet.
              </p>
            ) : (
              <ul className="divide-y divide-[#E4E9F2] dark:divide-[#2A375E]">
                {driveFiles.map((file) => (
                  <li key={file.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold">{file.name}</p>
                      <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">
                        Modified {new Date(file.modifiedTime).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={driveBusy}
                        onClick={() => handleDriveRestore(file)}
                        className="px-3 py-1.5 rounded-lg bg-[#3157D5] text-white text-xs font-semibold"
                      >
                        Restore
                      </button>
                      <button
                        type="button"
                        disabled={driveBusy}
                        onClick={() => setDriveConfirm({ action: 'overwrite', file })}
                        className="px-3 py-1.5 rounded-lg border border-[#E4E9F2] dark:border-[#3B4569] text-xs font-semibold"
                      >
                        Overwrite
                      </button>
                      <button
                        type="button"
                        disabled={driveBusy}
                        onClick={() => setDriveConfirm({ action: 'delete', file })}
                        className="px-3 py-1.5 rounded-lg border border-[#E45B68] text-[#E45B68] text-xs font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      {/* Advertising Disclosure */}
      <section className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-6 space-y-2">
        <h2 className="text-lg font-bold">Advertising &amp; Privacy Preferences</h2>
        <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7] leading-relaxed">
          To keep GlobalType Academy free, optional advertisement slots are reserved only on lower non-game content areas when enabled. Advertising preferences are kept separate from your local typing records, and advertisements never appear inside active typing tests or 3D games.
        </p>
      </section>

      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear all local data from this device?"
        description="This permanently deletes your profile, preferences, lesson progress, typing history, and game scores from this browser."
        confirmLabel="Clear All Data"
        destructive
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={async () => {
          await wipeAllData();
          setStatusMsg('All GlobalType Academy local data has been cleared from this device.');
          setConfirmClearOpen(false);
        }}
      />

      <ConfirmDialog
        open={Boolean(driveConfirm)}
        title={
          driveConfirm?.action === 'delete'
            ? `Delete "${driveConfirm.file.name}" from Google Drive?`
            : `Overwrite "${driveConfirm?.file.name}" in Google Drive?`
        }
        description={
          driveConfirm?.action === 'delete'
            ? 'This will delete the selected backup file from your Google Drive.'
            : 'This will replace the contents of that Google Drive backup file with your current local progress.'
        }
        confirmLabel={driveConfirm?.action === 'delete' ? 'Delete Backup' : 'Overwrite Backup'}
        destructive={driveConfirm?.action === 'delete'}
        onCancel={() => setDriveConfirm(null)}
        onConfirm={executeConfirmedDriveAction}
      />
    </div>
  );
}
