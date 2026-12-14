import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Check,
  Gamepad2,
  Globe,
  Keyboard,
  Search,
  ShieldCheck,
  Sparkles,
  Timer,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGES } from '../data/languages';
import { LESSONS } from '../data/lessons';
import { GAMES } from '../data/games';
import { AdSlot } from '../components/AdSlot';
import { GameArtwork } from '../components/GameArtwork';
import type { LanguageCode } from '../types';

/* Screen 01: Home / Landing (/) */
export function HomePage() {
  const { settings, profile, tr } = useApp();
  const primaryTarget = profile?.onboardingCompleted ? '/dashboard' : '/language';

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-white dark:bg-[#172344] border-b border-[#E4E9F2] dark:border-[#2A375E]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 lg:py-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#3157D5] dark:text-[#26C6DA]">
              Free International Typing Platform · 10 Languages · Local-First
            </p>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#101B3D] dark:text-white leading-tight">
              {tr('home.heroTitle')}
            </h1>
            <p className="text-base sm:text-lg text-[#5B657C] dark:text-[#A4AAC7] leading-relaxed max-w-xl">
              {tr('home.heroSubtitle')}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to={primaryTarget}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#3157D5] hover:bg-[#2646b3] text-white font-semibold text-base transition-colors"
              >
                <span>{tr('cta.startLearning')}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
              <Link
                to="/games"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-white dark:bg-[#0B1228] hover:bg-[#F5F7FC] dark:hover:bg-[#242F51] font-semibold text-base transition-colors"
              >
                <Gamepad2 className="w-4 h-4 text-[#26C6DA]" />
                <span>{tr('cta.exploreGames')}</span>
              </Link>
            </div>
            <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#35C99A]" />
              <span>No account or sign-up required · Your progress stays on this device</span>
            </p>
          </div>

          {/* 3D-Inspired Keyboard Hero Showcase */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl bg-[#101B3D] p-6 sm:p-8 text-white border border-[#243463] shadow-lg space-y-5">
              <div className="flex items-center justify-between text-xs text-[#A4AAC7]">
                <span className="font-semibold text-white">Live Practice Snapshot</span>
                <span className="font-mono-num">
                  {settings.interfaceLanguage.toUpperCase()} · {settings.dailyPracticeGoalMinutes}m daily goal
                </span>
              </div>

              <div className="rounded-2xl bg-[#0B1228] border border-[#2A375E] p-5 space-y-3">
                <div className="flex items-center justify-between text-xs text-[#A4AAC7]">
                  <span>Home Row &amp; Rhythm</span>
                  <span className="text-[#35C99A] font-semibold">Precision First</span>
                </div>
                <p className="font-mono-num text-lg sm:text-xl tracking-wide">
                  <span className="text-[#35C99A]">steady rhythm</span>{' '}
                  <span className="bg-[#3157D5] px-1 rounded text-white">b</span>
                  <span className="text-[#A4AAC7]">uilds speed</span>
                </p>
              </div>

              {/* Stylized Keycap Rows */}
              <div dir="ltr" className="grid grid-cols-10 gap-1.5 select-none">
                {['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'].map((k, idx) => (
                  <div
                    key={k}
                    className={`h-10 rounded-lg flex items-center justify-center font-mono-num text-xs font-bold border ${
                      idx === 2 || idx === 7
                        ? 'bg-[#3157D5] border-[#6A89FF] text-white'
                        : 'bg-[#172344] border-[#2D3D6B] text-[#DCE4FF]'
                    }`}
                  >
                    {k}
                  </div>
                ))}
                {['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';'].map((k, idx) => (
                  <div
                    key={k}
                    className={`h-10 rounded-lg flex items-center justify-center font-mono-num text-xs font-bold border ${
                      idx === 3 || idx === 6
                        ? 'bg-[#26C6DA] border-[#26C6DA] text-[#001F24]'
                        : 'bg-[#172344] border-[#2D3D6B] text-[#DCE4FF]'
                    }`}
                  >
                    {k}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Core Benefits */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-14 space-y-8">
        <div className="max-w-2xl space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#101B3D] dark:text-white">
            Focused education paired with engaging 3D practice
          </h2>
          <p className="text-sm sm:text-base text-[#5B657C] dark:text-[#A4AAC7]">
            Every mode uses one consistent typing calculation so your speed and accuracy stay reliable everywhere.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: BookOpen,
              title: 'Learn Step by Step',
              desc: 'Follow structured lessons from home-row anchors to punctuation and full sentences.',
            },
            {
              icon: Timer,
              title: 'Measure Your Speed',
              desc: 'Take distraction-free 1, 3, or 5-minute tests using canonical WPM and accuracy.',
            },
            {
              icon: Gamepad2,
              title: 'Play to Improve',
              desc: 'Train reflexes and word speed across seven original 3D browser typing games.',
            },
            {
              icon: BarChart3,
              title: 'Track Your Progress',
              desc: 'Inspect personal bests, weak keys, and daily practice streaks saved on your device.',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-6 space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-[#EEF0FF] dark:bg-[#242F51] text-[#3157D5] dark:text-[#6A89FF] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#101B3D] dark:text-white">{card.title}</h3>
                <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7] leading-relaxed">
                  {card.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Learning Path Preview */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 pb-14 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#101B3D] dark:text-white">
              Structured Learning Path
            </h2>
            <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7]">
              Start with Home Row Foundations and build toward full-sentence endurance.
            </p>
          </div>
          <Link
            to="/lessons"
            className="text-sm font-semibold text-[#3157D5] dark:text-[#6A89FF] hover:underline"
          >
            View all {LESSONS.length} lessons
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {LESSONS.slice(0, 3).map((lesson) => (
            <div
              key={lesson.id}
              className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#5B657C] dark:text-[#A4AAC7]">
                  {lesson.category} · {lesson.level} · {lesson.estimatedMinutes} min
                </p>
                <h3 className="text-lg font-bold text-[#101B3D] dark:text-white">{lesson.title}</h3>
                <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7]">{lesson.description}</p>
              </div>
              <Link
                to={`/lessons/${lesson.id}`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3157D5] dark:text-[#6A89FF] hover:underline"
              >
                <span>Open Lesson</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Gaming Zone Preview */}
      <section className="bg-[#0B1228] text-white py-14">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#26C6DA]">
                3D Gaming Zone
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold">
                Seven Original 3D Typing Games
              </h2>
              <p className="text-sm text-[#A4AAC7] max-w-xl">
                Every game runs directly in WebGL inside your browser with keyboard and mobile touch support.
              </p>
            </div>
            <Link
              to="/games"
              className="px-5 py-2.5 rounded-xl bg-[#3157D5] hover:bg-[#2646b3] text-white text-sm font-semibold"
            >
              Open Gaming Zone
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {GAMES.slice(0, 4).map((game) => (
              <div
                key={game.id}
                className="rounded-2xl bg-[#172344] border border-[#2A375E] overflow-hidden flex flex-col justify-between"
              >
                <GameArtwork gameId={game.id} className="h-36 w-full" />
                <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <p className="text-xs text-[#26C6DA] font-medium">
                      {game.skillFocus} · {game.difficulty}
                    </p>
                    <h3 className="text-base font-bold">{game.title}</h3>
                    <p className="text-xs text-[#A4AAC7] leading-relaxed">{game.description}</p>
                  </div>
                  <Link
                    to={game.route}
                    className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[#3157D5] hover:bg-[#2646b3] text-white text-xs font-semibold"
                  >
                    Play Now
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works + Trust Statement + Lower Ad Slot */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-14 space-y-10">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              step: '01. Choose Language & Goal',
              body: 'Pick one of 10 interface languages (including Urdu and Arabic RTL) and set a realistic daily minute target.',
            },
            {
              step: '02. Practice & Test Consistently',
              body: 'Complete structured lessons, free practice prompts, and timed tests with live character-by-character feedback.',
            },
            {
              step: '03. Reinforce in 3D Games',
              body: 'Build speed and reflexes in seven 3D games while keeping your full progress safely stored on your device.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-6 space-y-2"
            >
              <h3 className="text-base font-bold text-[#101B3D] dark:text-white">{item.step}</h3>
              <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7] leading-relaxed">
                {item.body}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl bg-[#EEF0FF] dark:bg-[#172344] border border-[#DDE1FF] dark:border-[#3B4569] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[#101B3D] dark:text-white">
              Free, private, and built for international learners
            </h3>
            <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7]">
              No registration, no paywalls, and optional Google Drive backup when you choose to connect it.
            </p>
          </div>
          <Link
            to="/language"
            className="px-4 py-2.5 rounded-xl bg-[#3157D5] text-white text-sm font-semibold whitespace-nowrap shrink-0"
          >
            Choose Language
          </Link>
        </div>

        <AdSlot placement="home-lower-content" />
      </section>
    </div>
  );
}

/* Screen 02: Language Selection (/language) */
export function LanguageSelectionPage() {
  const { settings, updateSettings, profile } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<LanguageCode>(settings.interfaceLanguage);

  const filtered = LANGUAGES.filter(
    (l) =>
      l.englishName.toLowerCase().includes(query.toLowerCase()) ||
      l.nativeName.toLowerCase().includes(query.toLowerCase()) ||
      l.code.toLowerCase().includes(query.toLowerCase())
  );

  const selectedMeta = LANGUAGES.find((l) => l.code === selected) ?? LANGUAGES[0];

  const handleConfirm = (code: LanguageCode) => {
    updateSettings({ interfaceLanguage: code, contentLanguage: code });
    if (profile?.onboardingCompleted) {
      navigate('/dashboard');
    } else {
      navigate('/welcome');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#3157D5] dark:text-[#26C6DA]">
          Step 1 of 2 · 10 Supported Interface Languages
        </p>
        <h1 className="text-3xl font-bold text-[#101B3D] dark:text-white">
          Select Your Interface Language
        </h1>
        <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7]">
          Urdu and Arabic switch the layout to right-to-left (RTL). You can change interface and typing content languages anytime in Settings.
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#68738A] absolute start-4 top-1/2 -translate-y-1/2" />
        <label htmlFor="language-search" className="sr-only">
          Search languages
        </label>
        <input
          id="language-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search English, Urdu, Arabic, Español..."
          className="w-full rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-white dark:bg-[#172344] ps-11 pe-4 py-3 text-sm outline-none focus:border-[#3157D5]"
        />
      </div>

      {/* Language Grid */}
      <div className="grid sm:grid-cols-2 gap-3">
        {filtered.map((lang) => {
          const isSelected = selected === lang.code;
          return (
            <button
              key={lang.code}
              type="button"
              onClick={() => setSelected(lang.code)}
              aria-pressed={isSelected}
              className={`text-start rounded-2xl border p-4 flex items-center justify-between gap-3 transition-colors ${
                isSelected
                  ? 'border-[#3157D5] bg-[#EEF0FF] dark:bg-[#242F51] ring-2 ring-[#3157D5]/30'
                  : 'border-[#E4E9F2] dark:border-[#2A375E] bg-white dark:bg-[#172344] hover:border-[#B8C4DF]'
              }`}
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-base font-bold text-[#101B3D] dark:text-white">
                    {lang.nativeName}
                  </span>
                  <span className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">
                    ({lang.englishName})
                  </span>
                </div>
                <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">
                  Direction: {lang.dir.toUpperCase()} · Code: {lang.code}
                </p>
              </div>
              {isSelected && (
                <span className="w-7 h-7 rounded-full bg-[#3157D5] text-white flex items-center justify-center shrink-0">
                  <Check className="w-4 h-4" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-[#E4E9F2] dark:border-[#2A375E] bg-white dark:bg-[#172344] p-6 text-center text-sm text-[#5B657C]">
          No language matched your filter. Try clearing the search box.
        </div>
      )}

      {/* Live Direction Preview */}
      <div
        dir={selectedMeta.dir}
        className="rounded-2xl border border-[#E4E9F2] dark:border-[#2A375E] bg-white dark:bg-[#172344] p-5 space-y-2"
      >
        <div className="flex items-center justify-between gap-2 text-xs text-[#5B657C] dark:text-[#A4AAC7]">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <Globe className="w-4 h-4 text-[#3157D5]" />
            <span>
              Layout Preview ({selectedMeta.nativeName} · {selectedMeta.dir.toUpperCase()})
            </span>
          </span>
        </div>
        <p className="text-base font-medium text-[#18233F] dark:text-white">
          {selectedMeta.samplePreview}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={() => handleConfirm('en')}
          className="px-4 py-2.5 rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-white dark:bg-[#172344] text-sm font-semibold"
        >
          Use English
        </button>
        <button
          type="button"
          onClick={() => handleConfirm(selected)}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#3157D5] hover:bg-[#2646b3] text-white text-sm font-semibold"
        >
          <span>Continue with {selectedMeta.englishName}</span>
          <ArrowRight className="w-4 h-4 rtl:rotate-180" />
        </button>
      </div>
    </div>
  );
}

/* Screen 03: Local Learner Setup (/welcome) */
export function WelcomeSetupPage() {
  const { profile, settings, updateProfile, updateSettings, tr } = useApp();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState(profile?.displayName ?? '');
  const [skillLevel, setSkillLevel] = useState<'beginner' | 'intermediate' | 'advanced'>(
    profile?.skillLevel ?? 'beginner'
  );
  const [goalMinutes, setGoalMinutes] = useState<5 | 10 | 15 | 20>(
    settings.dailyPracticeGoalMinutes
  );

  const handleSave = (skipName = false) => {
    updateSettings({ dailyPracticeGoalMinutes: goalMinutes });
    updateProfile({
      displayName: skipName ? undefined : displayName.trim().slice(0, 40) || undefined,
      skillLevel,
      onboardingCompleted: true,
    });
    navigate('/dashboard');
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#3157D5] dark:text-[#26C6DA]">
          Step 2 of 2 · Optional Local Setup
        </p>
        <h1 className="text-3xl font-bold text-[#101B3D] dark:text-white">
          {tr('welcome.heading')}
        </h1>
        <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7]">
          No account, email, or password is required. Preferences and progress are stored locally on this device.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSave(false);
        }}
        className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-6 space-y-6"
      >
        <div className="space-y-2">
          <label
            htmlFor="learner-display-name"
            className="block text-sm font-semibold text-[#18233F] dark:text-white"
          >
            Display Name (optional)
          </label>
          <input
            id="learner-display-name"
            type="text"
            maxLength={40}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="e.g. Amina, Alex, Kenji"
            className="w-full rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-[#F5F7FC] dark:bg-[#0B1228] px-4 py-3 text-sm outline-none focus:border-[#3157D5]"
          />
          <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">
            Your name stays on this device.
          </p>
        </div>

        <div className="space-y-2">
          <span className="block text-sm font-semibold text-[#18233F] dark:text-white">
            Current Typing Comfort Level
          </span>
          <div className="grid grid-cols-3 gap-2.5">
            {(['beginner', 'intermediate', 'advanced'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setSkillLevel(lvl)}
                aria-pressed={skillLevel === lvl}
                className={`py-2.5 px-3 rounded-xl border text-sm font-semibold capitalize transition-colors ${
                  skillLevel === lvl
                    ? 'bg-[#3157D5] text-white border-[#3157D5]'
                    : 'bg-white dark:bg-[#0B1228] border-[#E4E9F2] dark:border-[#3B4569]'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-sm font-semibold text-[#18233F] dark:text-white">
            Daily Practice Goal
          </span>
          <div className="grid grid-cols-4 gap-2.5">
            {([5, 10, 15, 20] as const).map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => setGoalMinutes(mins)}
                aria-pressed={goalMinutes === mins}
                className={`py-2.5 px-2 rounded-xl border text-sm font-mono-num font-semibold transition-colors ${
                  goalMinutes === mins
                    ? 'bg-[#3157D5] text-white border-[#3157D5]'
                    : 'bg-white dark:bg-[#0B1228] border-[#E4E9F2] dark:border-[#3B4569]'
                }`}
              >
                {mins} min
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-[#EEF0FF] dark:bg-[#242F51] p-4 flex items-start gap-3 text-xs text-[#18233F] dark:text-[#DCE4FF]">
          <Sparkles className="w-4 h-4 text-[#3157D5] dark:text-[#26C6DA] shrink-0 mt-0.5" />
          <span>
            You can export a local JSON backup or connect optional Google Drive backup anytime from Privacy &amp; Local Data.
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => handleSave(true)}
            className="px-4 py-2.5 rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] text-sm font-semibold"
          >
            Skip for now
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#3157D5] hover:bg-[#2646b3] text-white text-sm font-semibold"
          >
            <span>Continue to Dashboard</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>
      </form>
    </div>
  );
}
