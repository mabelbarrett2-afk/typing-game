import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Play, RotateCcw, ShieldAlert, Trophy } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getLanguageMeta, getPromptText, LANGUAGES } from '../data/languages';
import { getTypingSession } from '../services/storage';
import { analyzeWeakKeys } from '../services/typing';
import { AdSlot } from '../components/AdSlot';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { KeyboardVisualizer } from '../components/KeyboardVisualizer';
import { TypingEngineView, type TypingCompletionPayload } from '../components/TypingEngineView';
import type {
  AppSettings,
  LanguageCode,
  PracticeDifficulty,
  PracticeMode,
  TestDifficulty,
  TypingSessionRecord,
} from '../types';

/* Screen 07: Typing Practice Workspace (/practice) */
export function PracticeWorkspacePage() {
  const { settings, updateSettings, recordTypingSession, tr } = useApp();
  const [mode, setMode] = useState<PracticeMode>(settings.defaultPracticeMode);
  const [difficulty, setDifficulty] = useState<PracticeDifficulty>('medium');
  const [contentLang, setContentLang] = useState<LanguageCode>(settings.contentLanguage);
  const [prompt, setPrompt] = useState(() => getPromptText(settings.contentLanguage, settings.defaultPracticeMode, 'medium'));
  const [lastResult, setLastResult] = useState<TypingCompletionPayload | null>(null);
  const [savedFlag, setSavedFlag] = useState<boolean | null>(null);
  const [activeKey, setActiveKey] = useState<string | undefined>(undefined);

  const regeneratePrompt = (
    nextLang = contentLang,
    nextMode = mode,
    nextDiff = difficulty
  ) => {
    setPrompt(getPromptText(nextLang, nextMode, nextDiff));
    setLastResult(null);
    setSavedFlag(null);
  };

  const handleComplete = async (payload: TypingCompletionPayload) => {
    setLastResult(payload);
    const saved = await recordTypingSession({
      id:
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `practice-${Date.now()}`,
      kind: 'practice',
      mode,
      difficulty,
      contentLanguage: contentLang,
      startedAt: payload.startedAt,
      completedAt: payload.completedAt,
      activeDurationSeconds: payload.activeDurationSeconds,
      targetText: payload.targetText,
      typedText: payload.typedText,
      correctCharacters: payload.correctCharacters,
      incorrectCharacters: payload.incorrectCharacters,
      totalTypedCharacters: payload.totalTypedCharacters,
      wpm: payload.wpm,
      accuracy: payload.accuracy,
      completed: true,
    });
    setSavedFlag(saved);
  };

  const contentMeta = getLanguageMeta(contentLang);

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#101B3D] dark:text-white">
            Typing Practice Workspace
          </h1>
          <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7]">
            Open-ended practice with live character feedback. Select mode, difficulty, and prompt language.
          </p>
        </div>

        <button
          type="button"
          onClick={() => regeneratePrompt()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-white dark:bg-[#172344] text-sm font-semibold self-start"
        >
          <RotateCcw className="w-4 h-4" />
          <span>New Prompt</span>
        </button>
      </div>

      {/* Mode, Difficulty & Content Language Controls */}
      <div className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F5F7FC] dark:bg-[#0B1228]">
            {(['words', 'sentences', 'paragraph'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  regeneratePrompt(contentLang, m, difficulty);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize ${
                  mode === m
                    ? 'bg-white dark:bg-[#3157D5] text-[#101B3D] dark:text-white shadow-sm'
                    : 'text-[#5B657C] dark:text-[#A4AAC7]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F5F7FC] dark:bg-[#0B1228]">
            {(['easy', 'medium', 'hard'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  setDifficulty(d);
                  regeneratePrompt(contentLang, mode, d);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize ${
                  difficulty === d
                    ? 'bg-white dark:bg-[#3157D5] text-[#101B3D] dark:text-white shadow-sm'
                    : 'text-[#5B657C] dark:text-[#A4AAC7]'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="practice-content-lang" className="text-xs font-semibold text-[#5B657C] dark:text-[#A4AAC7]">
            Prompt Language:
          </label>
          <select
            id="practice-content-lang"
            value={contentLang}
            onChange={(e) => {
              const next = e.target.value as LanguageCode;
              setContentLang(next);
              regeneratePrompt(next, mode, difficulty);
            }}
            className="rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-[#F5F7FC] dark:bg-[#0B1228] px-3 py-1.5 text-xs font-semibold"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.nativeName} ({l.dir.toUpperCase()})
              </option>
            ))}
          </select>
        </div>
      </div>

      <TypingEngineView
        targetText={prompt}
        contentDir={contentMeta.dir}
        modeLabel={`${mode} · ${difficulty} · ${contentMeta.englishName} (${contentMeta.dir.toUpperCase()})`}
        onComplete={handleComplete}
        onActiveKeyChange={setActiveKey}
      />

      <section className="rounded-2xl border border-[#E4E9F2] bg-white p-4 dark:border-[#2A375E] dark:bg-[#172344] space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-[#101B3D] dark:text-white">Live Keyboard &amp; Finger Guide</h2>
            <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">Follow the highlighted key and the glowing finger. Keep your eyes on the screen.</p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="practice-keyboard-layout" className="text-xs font-semibold text-[#5B657C] dark:text-[#A4AAC7]">Keyboard:</label>
            <select
              id="practice-keyboard-layout"
              value={contentLang === 'ur' ? 'phonetic' : settings.keyboardLayout}
              disabled={contentLang === 'ur'}
              onChange={(e) => updateSettings({ keyboardLayout: e.target.value as AppSettings['keyboardLayout'] })}
              className="rounded-xl border border-[#E4E9F2] bg-[#F5F7FC] px-3 py-2 text-xs font-semibold dark:border-[#3B4569] dark:bg-[#0B1228]"
            >
              <option value="qwerty">QWERTY</option>
              <option value="azerty">AZERTY</option>
              <option value="qwertz">QWERTZ</option>
              <option value="phonetic">Urdu Phonetic (CRULP v1.2)</option>
            </select>
          </div>
        </div>
        <KeyboardVisualizer
          activeKey={activeKey}
          keyboardLayout={settings.keyboardLayout}
          language={contentLang}
          showHands
        />
        {contentLang === 'ur' ? (
          <p className="rounded-xl bg-[#EEF0FF] px-3 py-2.5 text-xs leading-relaxed text-[#263A83] dark:bg-[#242F51] dark:text-[#D8E0FF]">
            Urdu ke liye Windows mein Urdu Phonetic (CRULP) keyboard enable karein aur Win + Space se switch karein. Website aap ke device ka input language khud switch nahi kar sakti.
          </p>
        ) : (contentLang === 'ar' || contentLang === 'hi' || contentLang === 'zh' || contentLang === 'ja') ? (
          <p className="text-xs leading-relaxed text-[#5B657C] dark:text-[#A4AAC7]">
            Is script ki typing aap ke device ke installed input method/IME se hoti hai. Yeh guide physical keyboard aur finger placement dikhati hai; har IME ke character-composition steps alag ho sakte hain.
          </p>
        ) : null}
      </section>

      {lastResult && (
        <div className="rounded-2xl bg-white dark:bg-[#172344] border border-[#35C99A] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-base font-bold text-[#101B3D] dark:text-white flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#35C99A]" />
              <span>Practice Session Complete</span>
            </p>
            <p className="text-sm font-mono-num text-[#5B657C] dark:text-[#A4AAC7]">
              {Math.round(lastResult.wpm)} WPM · {Math.round(lastResult.accuracy)}% Accuracy ·{' '}
              {lastResult.activeDurationSeconds.toFixed(1)}s{' '}
              {savedFlag === true ? `· ${tr('local.savedNote')}` : savedFlag === false ? '· Memory only (storage unavailable)' : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={() => regeneratePrompt()}
            className="px-5 py-2.5 rounded-xl bg-[#3157D5] text-white text-sm font-semibold"
          >
            Practice Next Prompt
          </button>
        </div>
      )}
    </div>
  );
}

/* Screen 08: Typing Test Setup (/tests) */
export function TestSetupPage() {
  const { settings } = useApp();
  const navigate = useNavigate();

  const [durationMinutes, setDurationMinutes] = useState<1 | 3 | 5>(1);
  const [difficulty, setDifficulty] = useState<TestDifficulty>('standard');
  const [textMode, setTextMode] = useState<'words' | 'paragraph'>('words');
  const [contentLang, setContentLang] = useState<LanguageCode>(settings.contentLanguage);

  const handleStartTest = () => {
    const params = new URLSearchParams({
      duration: String(durationMinutes),
      difficulty,
      mode: textMode,
      lang: contentLang,
    });
    navigate(`/tests/active?${params.toString()}`);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-[#101B3D] dark:text-white">
          Timed Typing Test Setup
        </h1>
        <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7]">
          Configure your timed typing assessment. Active tests are completely distraction-free and results are saved locally on this device.
        </p>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-6 space-y-6">
        <div className="space-y-2">
          <span className="block text-sm font-semibold">Test Duration</span>
          <div className="grid grid-cols-3 gap-3">
            {([1, 3, 5] as const).map((min) => (
              <button
                key={min}
                type="button"
                onClick={() => setDurationMinutes(min)}
                aria-pressed={durationMinutes === min}
                className={`py-3 rounded-xl border text-sm font-semibold ${
                  durationMinutes === min
                    ? 'bg-[#3157D5] text-white border-[#3157D5]'
                    : 'bg-[#F5F7FC] dark:bg-[#0B1228] border-[#E4E9F2] dark:border-[#3B4569]'
                }`}
              >
                {min} {min === 1 ? 'Minute' : 'Minutes'}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-sm font-semibold">Difficulty Level</span>
          <div className="grid grid-cols-3 gap-3">
            {(['beginner', 'standard', 'advanced'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDifficulty(d)}
                aria-pressed={difficulty === d}
                className={`py-3 rounded-xl border text-sm font-semibold capitalize ${
                  difficulty === d
                    ? 'bg-[#3157D5] text-white border-[#3157D5]'
                    : 'bg-[#F5F7FC] dark:bg-[#0B1228] border-[#E4E9F2] dark:border-[#3B4569]'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <span className="block text-sm font-semibold">Text Mode</span>
            <div className="grid grid-cols-2 gap-2">
              {(['words', 'paragraph'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setTextMode(m)}
                  aria-pressed={textMode === m}
                  className={`py-2.5 rounded-xl border text-sm font-semibold capitalize ${
                    textMode === m
                      ? 'bg-[#3157D5] text-white border-[#3157D5]'
                      : 'bg-[#F5F7FC] dark:bg-[#0B1228] border-[#E4E9F2] dark:border-[#3B4569]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="test-lang-select" className="block text-sm font-semibold">
              Test Content Language
            </label>
            <select
              id="test-lang-select"
              value={contentLang}
              onChange={(e) => setContentLang(e.target.value as LanguageCode)}
              className="w-full rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-[#F5F7FC] dark:bg-[#0B1228] px-3 py-2.5 text-sm font-semibold"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} ({l.englishName})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="rounded-xl bg-[#EEF0FF] dark:bg-[#242F51] p-4 text-sm flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-[#101B3D] dark:text-white">
            Summary: {durationMinutes} min · {difficulty} · {textMode} · {getLanguageMeta(contentLang).englishName}
          </span>
          <span className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">
            Saved locally on this device
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <Link
            to="/practice"
            className="px-4 py-2.5 rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] text-sm font-semibold"
          >
            Practice First
          </Link>
          <button
            type="button"
            onClick={handleStartTest}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#3157D5] hover:bg-[#2646b3] text-white text-sm font-semibold"
          >
            <Play className="w-4 h-4" />
            <span>Start Test</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* Screen 09: Active Typing Test (/tests/active) */
export function ActiveTestPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { settings, recordTypingSession } = useApp();

  const durationMinutes = Number(searchParams.get('duration') || '1');
  const validMinutes = durationMinutes === 3 || durationMinutes === 5 ? durationMinutes : 1;
  const difficulty = (searchParams.get('difficulty') as TestDifficulty) || 'standard';
  const textMode = searchParams.get('mode') === 'paragraph' ? 'paragraph' : 'words';
  const lang = (searchParams.get('lang') as LanguageCode) || settings.contentLanguage;

  const [confirmExitOpen, setConfirmExitOpen] = useState(false);

  const prompt = useMemo(() => {
    const base = getPromptText(lang, textMode, difficulty);
    // Provide extended continuous passage for longer timed tests
    return `${base} ${getPromptText(lang, textMode, difficulty)} ${getPromptText(lang, textMode, difficulty)}`;
  }, [lang, textMode, difficulty]);

  const langMeta = getLanguageMeta(lang);

  const handleComplete = async (payload: TypingCompletionPayload) => {
    const id =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `test-${Date.now()}`;
    await recordTypingSession({
      id,
      kind: 'test',
      mode: textMode,
      difficulty,
      contentLanguage: lang,
      startedAt: payload.startedAt,
      completedAt: payload.completedAt,
      activeDurationSeconds: payload.activeDurationSeconds,
      targetText: payload.targetText,
      typedText: payload.typedText,
      correctCharacters: payload.correctCharacters,
      incorrectCharacters: payload.incorrectCharacters,
      totalTypedCharacters: payload.totalTypedCharacters,
      wpm: payload.wpm,
      accuracy: payload.accuracy,
      completed: true,
    });
    navigate(`/tests/results?id=${encodeURIComponent(id)}`, { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#0B1228] text-white py-8 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#26C6DA]">
              Distraction-Free Timed Test
            </p>
            <h1 className="text-2xl font-bold">
              {validMinutes}-Minute Test · {difficulty} · {textMode}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setConfirmExitOpen(true)}
            className="px-4 py-2 rounded-xl border border-[#3B4569] bg-[#172344] text-sm font-semibold hover:bg-[#242F51]"
          >
            Exit Test
          </button>
        </div>

        <TypingEngineView
          targetText={prompt}
          contentDir={langMeta.dir}
          modeLabel={`${validMinutes}m Timed Test · ${langMeta.englishName}`}
          countdownSeconds={validMinutes * 60}
          autoStart
          onComplete={handleComplete}
        />

        <ConfirmDialog
          open={confirmExitOpen}
          title="Leave active typing test?"
          description="Leaving now will discard your current uncompleted test attempt."
          confirmLabel="Leave Test"
          cancelLabel="Keep Typing"
          destructive
          onCancel={() => setConfirmExitOpen(false)}
          onConfirm={() => navigate('/tests')}
        />
      </div>
    </div>
  );
}

/* Screen 10: Typing Test Results (/tests/results) */
export function TestResultsPage() {
  const [searchParams] = useSearchParams();
  const { typingSessions, tr } = useApp();
  const resultId = searchParams.get('id');
  const [loadedRecord, setLoadedRecord] = useState<TypingSessionRecord | null>(null);
  const [checkedStorage, setCheckedStorage] = useState(false);

  useEffect(() => {
    let active = true;
    const matchInCtx = typingSessions.find((s) => s.id === resultId);
    if (matchInCtx) {
      setLoadedRecord(matchInCtx);
      setCheckedStorage(true);
      return;
    }
    if (resultId) {
      void getTypingSession(resultId).then((rec) => {
        if (!active) return;
        setLoadedRecord(rec ?? null);
        setCheckedStorage(true);
      });
    } else {
      const latestTest = typingSessions
        .filter((s) => s.kind === 'test' && s.completed)
        .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())[0];
      setLoadedRecord(latestTest ?? null);
      setCheckedStorage(true);
    }
    return () => {
      active = false;
    };
  }, [resultId, typingSessions]);

  const bestTestWpm = useMemo(() => {
    const tests = typingSessions.filter((s) => s.kind === 'test' && s.completed);
    return tests.reduce((max, s) => Math.max(max, s.wpm), 0);
  }, [typingSessions]);

  const weakKeys = useMemo(() => analyzeWeakKeys(typingSessions, 2).slice(0, 4), [typingSessions]);

  if (!checkedStorage) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-sm text-[#5B657C]">
        Loading saved test results...
      </div>
    );
  }

  if (!loadedRecord) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <ShieldAlert className="w-10 h-10 text-[#FFB547] mx-auto" />
        <h1 className="text-2xl font-bold">Test Result Unavailable</h1>
        <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7]">
          No saved test record matched this link. Local results remain on the device where the test was completed.
        </p>
        <div className="flex justify-center gap-3">
          <Link
            to="/tests"
            className="px-5 py-2.5 rounded-xl bg-[#3157D5] text-white text-sm font-semibold"
          >
            Start New Test
          </Link>
          <Link
            to="/dashboard"
            className="px-5 py-2.5 rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] text-sm font-semibold"
          >
            Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const isPersonalBest = bestTestWpm > 0 && loadedRecord.wpm >= bestTestWpm;

  const feedbackText =
    loadedRecord.accuracy >= 96
      ? 'Strong precision and steady control. Gradually raise your pace while maintaining clean keystrokes.'
      : loadedRecord.accuracy >= 88
        ? 'Solid rhythm overall. Slowing slightly on unfamiliar words can help reduce errors.'
        : 'Prioritize accuracy over speed on your next warmup so finger placement becomes automatic.';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#35C99A]">
            Test Completed · {tr('local.savedNote')}
          </p>
          <h1 className="text-3xl font-bold text-[#101B3D] dark:text-white mt-0.5">
            Typing Test Results
          </h1>
        </div>
        {isPersonalBest && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FFEEDD] text-[#291800] text-sm font-bold">
            <Trophy className="w-4 h-4 text-[#B26A00]" />
            <span>Personal Best Test WPM</span>
          </div>
        )}
      </div>

      {/* Primary Results Card */}
      <div className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-6 sm:p-8 space-y-6">
        <div className="grid sm:grid-cols-4 gap-4">
          <div className="rounded-xl bg-[#EEF0FF] dark:bg-[#242F51] p-5">
            <p className="text-xs font-semibold text-[#3157D5] dark:text-[#6A89FF]">Speed (WPM)</p>
            <p className="text-4xl font-extrabold font-mono-num mt-1 text-[#101B3D] dark:text-white">
              {Math.round(loadedRecord.wpm)}
            </p>
          </div>
          <div className="rounded-xl bg-[#BCFFE1]/40 dark:bg-[#002116] p-5">
            <p className="text-xs font-semibold text-[#1F8A66] dark:text-[#35C99A]">Accuracy</p>
            <p className="text-4xl font-extrabold font-mono-num mt-1">
              {Math.round(loadedRecord.accuracy)}%
            </p>
          </div>
          <div className="rounded-xl bg-[#F5F7FC] dark:bg-[#0B1228] p-5">
            <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">Correct / Errors</p>
            <p className="text-2xl font-bold font-mono-num mt-2">
              {loadedRecord.correctCharacters} /{' '}
              <span className="text-[#E45B68]">{loadedRecord.incorrectCharacters}</span>
            </p>
          </div>
          <div className="rounded-xl bg-[#F5F7FC] dark:bg-[#0B1228] p-5">
            <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">Active Duration</p>
            <p className="text-2xl font-bold font-mono-num mt-2">
              {loadedRecord.activeDurationSeconds.toFixed(1)}s
            </p>
          </div>
        </div>

        <p className="text-sm text-[#18233F] dark:text-[#DCE4FF] leading-relaxed">
          {feedbackText}
        </p>

        {weakKeys.length > 0 && (
          <div className="pt-4 border-t border-[#E4E9F2] dark:border-[#2A375E] flex flex-wrap items-center gap-3 text-xs">
            <span className="font-semibold text-[#5B657C] dark:text-[#A4AAC7]">
              Keys to watch:
            </span>
            {weakKeys.map((wk) => (
              <span
                key={wk.key}
                className="font-mono-num font-bold text-[#101B3D] dark:text-white"
              >
                “{wk.key.toUpperCase()}” ({Math.round(wk.accuracy)}%)
              </span>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            to="/tests"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3157D5] hover:bg-[#2646b3] text-white text-sm font-semibold"
          >
            <span>Try Again</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </Link>
          <Link
            to="/practice"
            className="px-5 py-2.5 rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] text-sm font-semibold"
          >
            Practice Weak Keys
          </Link>
          <Link
            to="/dashboard"
            className="px-5 py-2.5 rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] text-sm font-semibold"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>

      <AdSlot placement="test-results-lower" />
    </div>
  );
}
