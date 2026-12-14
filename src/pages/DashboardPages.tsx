import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  Gamepad2,
  Keyboard,
  Search,
  Timer,
  Trophy,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LESSONS, getLessonById } from '../data/lessons';
import { getGameById } from '../data/games';
import { AdSlot } from '../components/AdSlot';
import { KeyboardVisualizer } from '../components/KeyboardVisualizer';
import { TypingEngineView, type TypingCompletionPayload } from '../components/TypingEngineView';

/* Screen 04: Learner Dashboard (/dashboard) */
export function DashboardPage() {
  const { profile, summary, typingSessions, gameSessions, lessonProgress, tr } = useApp();

  const completedIds = new Set(
    lessonProgress.filter((l) => l.status === 'completed').map((l) => l.lessonId)
  );
  const nextLesson = LESSONS.find((l) => !completedIds.has(l.id)) ?? LESSONS[0];

  const recentItems = useMemo(() => {
    const tList = typingSessions.map((s) => ({
      id: s.id,
      type: s.kind,
      title:
        s.kind === 'lesson'
          ? getLessonById(s.lessonId)?.title ?? 'Typing Lesson'
          : s.kind === 'test'
            ? 'Timed Typing Test'
            : 'Free Practice',
      metric: `${Math.round(s.wpm)} WPM · ${Math.round(s.accuracy)}%`,
      date: s.completedAt,
    }));
    const gList = gameSessions.map((g) => ({
      id: g.id,
      type: 'game',
      title: getGameById(g.gameId)?.title ?? '3D Game',
      metric: `Score ${g.score} · ${Math.round(g.wpm)} WPM`,
      date: g.completedAt,
    }));
    return [...tList, ...gList]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [typingSessions, gameSessions]);

  const maxWeeklyMin = Math.max(
    1,
    ...summary.weeklySeries.map((d) => d.practiceMinutes + d.gameMinutes)
  );

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#5B657C] dark:text-[#A4AAC7]">
            {tr('local.savedNote')} · Local Learner Workspace
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#101B3D] dark:text-white mt-0.5">
            {profile?.displayName ? `Welcome back, ${profile.displayName}` : 'Welcome to your Dashboard'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/practice"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#3157D5] hover:bg-[#2646b3] text-white text-sm font-semibold"
          >
            <Keyboard className="w-4 h-4" />
            <span>Start Practice</span>
          </Link>
          <Link
            to="/tests"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-white dark:bg-[#172344] text-sm font-semibold"
          >
            <Timer className="w-4 h-4 text-[#3157D5]" />
            <span>Take a Test</span>
          </Link>
          <Link
            to="/games"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#101B3D] text-white text-sm font-semibold"
          >
            <Gamepad2 className="w-4 h-4 text-[#26C6DA]" />
            <span>Play a Game</span>
          </Link>
        </div>
      </div>

      {/* Summary Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-5">
          <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">Current WPM</p>
          <p className="text-3xl font-bold font-mono-num mt-1 text-[#3157D5] dark:text-[#6A89FF]">
            {summary.currentWpm > 0 ? Math.round(summary.currentWpm) : '—'}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-5">
          <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">Weighted Accuracy</p>
          <p className="text-3xl font-bold font-mono-num mt-1 text-[#1F8A66] dark:text-[#35C99A]">
            {summary.weightedAccuracy > 0 ? `${Math.round(summary.weightedAccuracy)}%` : '—'}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-5">
          <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">Practice Time</p>
          <p className="text-3xl font-bold font-mono-num mt-1">
            {summary.totalPracticeMinutes.toFixed(1)}m
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-5">
          <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">XP / Coins</p>
          <p className="text-2xl font-bold font-mono-num mt-1 text-[#B26A00] dark:text-[#FFB547]">
            {summary.totalXp} XP · {summary.totalCoins}
          </p>
        </div>
        <div className="col-span-2 lg:col-span-1 rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-5">
          <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">Local Streak</p>
          <p className="text-3xl font-bold font-mono-num mt-1 inline-flex items-center gap-2">
            <Flame className="w-5 h-5 text-[#FFB547]" />
            <span>{summary.currentStreakDays}d</span>
          </p>
        </div>
      </div>

      {/* Main Content Split: Continue Learning + Daily Goal */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#3157D5] dark:text-[#26C6DA]">
              {completedIds.size === 0 ? 'Start a Lesson' : 'Continue Learning'}
            </p>
            <h2 className="text-xl font-bold text-[#101B3D] dark:text-white">
              {nextLesson.title}
            </h2>
            <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7]">
              {nextLesson.category} · {nextLesson.level} · {nextLesson.estimatedMinutes} min
            </p>
            <p className="text-sm text-[#18233F] dark:text-[#DCE4FF]">{nextLesson.objective}</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E4E9F2] dark:border-[#2A375E]">
            <span className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">
              {completedIds.size} of {LESSONS.length} lessons completed
            </span>
            <Link
              to={`/lessons/${nextLesson.id}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3157D5] hover:bg-[#2646b3] text-white text-sm font-semibold"
            >
              <span>{completedIds.size === 0 ? 'Start First Lesson' : 'Open Next Lesson'}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#101B3D] dark:text-white">Daily Practice Goal</h2>
            <Link
              to="/daily-goals"
              className="text-xs font-semibold text-[#3157D5] dark:text-[#6A89FF] hover:underline"
            >
              View Goals
            </Link>
          </div>
          <div className="space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-bold font-mono-num">
                {summary.todayPracticeMinutes.toFixed(1)} / {summary.dailyGoalMinutes} min
              </span>
              <span className="text-sm font-semibold text-[#1F8A66] dark:text-[#35C99A]">
                {Math.round(summary.dailyGoalPercent)}%
              </span>
            </div>
            <div className="h-3 rounded-full bg-[#EEF0FF] dark:bg-[#0B1228] overflow-hidden">
              <div
                className="h-full bg-[#35C99A] transition-all"
                style={{ width: `${summary.dailyGoalPercent}%` }}
              />
            </div>
            <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">
              Counts active lessons, practice, and timed tests today. 3D games are tracked separately.
            </p>
          </div>
        </div>
      </div>

      {/* Weekly Activity + Recent Sessions */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#101B3D] dark:text-white">
              Last 7 Days Activity
            </h2>
            <Link
              to="/progress/analytics"
              className="text-xs font-semibold text-[#3157D5] dark:text-[#6A89FF] hover:underline"
            >
              Detailed Analytics
            </Link>
          </div>

          {summary.totalPracticeMinutes === 0 && summary.totalGameMinutes === 0 ? (
            <div className="rounded-xl bg-[#F5F7FC] dark:bg-[#0B1228] p-6 text-center space-y-2">
              <p className="text-sm font-semibold">No local activity recorded yet</p>
              <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">
                Complete your first lesson, practice prompt, or 3D game to see your 7-day trend.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-7 gap-2 items-end h-36 pt-4">
              {summary.weeklySeries.map((day) => {
                const total = day.practiceMinutes + day.gameMinutes;
                const heightPct = Math.max(6, Math.round((total / maxWeeklyMin) * 100));
                return (
                  <div key={day.date} className="flex flex-col items-center gap-1.5 h-full justify-end">
                    <span className="text-[11px] font-mono-num text-[#5B657C] dark:text-[#A4AAC7]">
                      {total > 0 ? `${total.toFixed(0)}m` : ''}
                    </span>
                    <div className="w-full max-w-[32px] bg-[#EEF0FF] dark:bg-[#0B1228] rounded-lg h-24 flex items-end overflow-hidden">
                      <div
                        className="w-full bg-[#3157D5] dark:bg-[#26C6DA] rounded-lg"
                        style={{ height: `${total > 0 ? heightPct : 4}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-[#5B657C] dark:text-[#A4AAC7]">
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#101B3D] dark:text-white">
              Recent Local Activity
            </h2>
            <Link
              to="/history"
              className="text-xs font-semibold text-[#3157D5] dark:text-[#6A89FF] hover:underline"
            >
              Full History
            </Link>
          </div>

          {recentItems.length === 0 ? (
            <div className="rounded-xl bg-[#F5F7FC] dark:bg-[#0B1228] p-6 text-center space-y-2">
              <p className="text-sm font-semibold">Your completed sessions will appear here</p>
              <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">
                Try a quick 1-minute practice or launch a 3D game from the Gaming Zone.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#E4E9F2] dark:divide-[#2A375E]">
              {recentItems.map((item) => (
                <li key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#18233F] dark:text-white">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7] capitalize">
                      {item.type} · {new Date(item.date).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="text-sm font-mono-num font-semibold text-[#3157D5] dark:text-[#26C6DA]">
                    {item.metric}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <AdSlot placement="dashboard-lower" />
    </div>
  );
}

/* Screen 05: Typing Lessons Library (/lessons) */
export function LessonsLibraryPage() {
  const { lessonProgress } = useApp();
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>(
    'All'
  );

  const progressMap = new Map(lessonProgress.map((p) => [p.lessonId, p]));

  const filtered = LESSONS.filter((lesson) => {
    const matchesLevel = levelFilter === 'All' || lesson.level === levelFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      lesson.title.toLowerCase().includes(q) ||
      lesson.category.toLowerCase().includes(q) ||
      lesson.description.toLowerCase().includes(q);
    return matchesLevel && matchesQuery;
  });

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-[#101B3D] dark:text-white">
          Typing Lessons Library
        </h1>
        <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7]">
          Master keyboard layout step by step. Opening a lesson shows its overview; completion is earned by finishing every exercise step.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#68738A] absolute start-4 top-1/2 -translate-y-1/2" />
          <label htmlFor="lesson-search" className="sr-only">
            Search lessons
          </label>
          <input
            id="lesson-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by topic, row, or skill..."
            className="w-full rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-white dark:bg-[#172344] ps-11 pe-4 py-2.5 text-sm outline-none focus:border-[#3157D5]"
          />
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] overflow-x-auto">
          {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                levelFilter === lvl
                  ? 'bg-[#3157D5] text-white'
                  : 'text-[#5B657C] dark:text-[#A4AAC7] hover:text-[#18233F] dark:hover:text-white'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-10 text-center space-y-3">
          <p className="text-base font-bold">No lessons matched your search</p>
          <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7]">
            Try selecting “All” levels or clearing your search query.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setLevelFilter('All');
            }}
            className="px-4 py-2 rounded-xl bg-[#3157D5] text-white text-sm font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((lesson) => {
            const prog = progressMap.get(lesson.id);
            const isCompleted = prog?.status === 'completed';
            return (
              <div
                key={lesson.id}
                className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#5B657C] dark:text-[#A4AAC7]">
                    <span>
                      {lesson.category} · {lesson.level}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{lesson.estimatedMinutes} min</span>
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-[#101B3D] dark:text-white">
                    {lesson.title}
                  </h2>
                  <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7] leading-relaxed">
                    {lesson.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#E4E9F2] dark:border-[#2A375E]">
                  <span
                    className={`text-xs font-semibold inline-flex items-center gap-1.5 ${
                      isCompleted
                        ? 'text-[#1F8A66] dark:text-[#35C99A]'
                        : prog?.status === 'in-progress'
                          ? 'text-[#3157D5] dark:text-[#6A89FF]'
                          : 'text-[#5B657C] dark:text-[#A4AAC7]'
                    }`}
                  >
                    {isCompleted && <CheckCircle2 className="w-4 h-4" />}
                    <span>
                      {isCompleted
                        ? `Completed (${Math.round(prog?.bestWpm ?? 0)} WPM)`
                        : prog?.status === 'in-progress'
                          ? `In progress (${prog.completedSteps.length}/${lesson.steps.length} steps)`
                          : `${lesson.steps.length} steps`}
                    </span>
                  </span>

                  <Link
                    to={`/lessons/${lesson.id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3157D5] hover:bg-[#2646b3] text-white text-xs font-semibold"
                  >
                    <span>Open Lesson</span>
                    <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AdSlot placement="lessons-library-lower" />
    </div>
  );
}

/* Screen 06: Lesson Overview + Interactive Step Runner (/lessons/:lessonId) */
export function LessonOverviewPage() {
  const { lessonId } = useParams();
  const navigate = useNavigate();
  const { lessonProgress, recordLessonProgress, recordTypingSession } = useApp();

  const lesson = getLessonById(lessonId);
  const [activeStepIndex, setActiveStepIndex] = useState<number | null>(null);
  const [activeKey, setActiveKey] = useState<string | undefined>(undefined);
  const [stepFeedback, setStepFeedback] = useState<{
    passed: boolean;
    wpm: number;
    accuracy: number;
  } | null>(null);

  if (!lesson) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold">Lesson Not Found</h1>
        <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7]">
          This lesson ID does not exist in the curriculum.
        </p>
        <Link
          to="/lessons"
          className="inline-flex px-5 py-2.5 rounded-xl bg-[#3157D5] text-white text-sm font-semibold"
        >
          Back to Lessons
        </Link>
      </div>
    );
  }

  const existingProgress = lessonProgress.find((p) => p.lessonId === lesson.id);
  const completedStepsSet = new Set(existingProgress?.completedSteps ?? []);
  const lessonIndex = LESSONS.findIndex((l) => l.id === lesson.id);
  const nextLesson = lessonIndex >= 0 && lessonIndex + 1 < LESSONS.length ? LESSONS[lessonIndex + 1] : null;

  const currentStep = activeStepIndex !== null ? lesson.steps[activeStepIndex] : null;

  const handleStepComplete = async (payload: TypingCompletionPayload) => {
    if (!currentStep) return;

    await recordTypingSession({
      id:
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `lesson-${Date.now()}`,
      kind: 'lesson',
      lessonId: lesson.id,
      contentLanguage: 'en',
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

    const passed =
      payload.accuracy >= currentStep.minAccuracy && payload.wpm >= currentStep.minWpm;

    setStepFeedback({ passed, wpm: payload.wpm, accuracy: payload.accuracy });

    if (passed) {
      const mergedSteps = Array.from(new Set([...completedStepsSet, currentStep.id]));
      const allDone = lesson.steps.every((s) => mergedSteps.includes(s.id));
      await recordLessonProgress({
        lessonId: lesson.id,
        status: allDone ? 'completed' : 'in-progress',
        completedSteps: mergedSteps,
        bestWpm: Math.max(existingProgress?.bestWpm ?? 0, payload.wpm),
        bestAccuracy: Math.max(existingProgress?.bestAccuracy ?? 0, payload.accuracy),
        completedAt: allDone ? new Date().toISOString() : existingProgress?.completedAt,
      });
    }
  };

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <nav aria-label="Breadcrumb" className="text-xs text-[#5B657C] dark:text-[#A4AAC7] flex items-center gap-2">
        <Link to="/lessons" className="hover:underline">
          Learn
        </Link>
        <span>/</span>
        <Link to="/lessons" className="hover:underline">
          Lessons
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#18233F] dark:text-white">{lesson.title}</span>
      </nav>

      {currentStep ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#3157D5] dark:text-[#26C6DA]">
                {lesson.title} · Step {activeStepIndex! + 1} of {lesson.steps.length}
              </p>
              <h1 className="text-2xl font-bold text-[#101B3D] dark:text-white">
                {currentStep.title}
              </h1>
              <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7] mt-1">
                Pass target: {currentStep.minAccuracy}% accuracy · {currentStep.minWpm} WPM
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveStepIndex(null);
                setStepFeedback(null);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-white dark:bg-[#172344] text-sm font-semibold"
            >
              <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
              <span>Lesson Overview</span>
            </button>
          </div>

          <TypingEngineView
            targetText={currentStep.prompt}
            modeLabel={`Lesson Step ${activeStepIndex! + 1}`}
            onComplete={handleStepComplete}
            onActiveKeyChange={setActiveKey}
          />

          {stepFeedback && (
            <div
              className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                stepFeedback.passed
                  ? 'bg-[#BCFFE1]/40 dark:bg-[#002116] border-[#35C99A]'
                  : 'bg-[#FFEEDD] dark:bg-[#291800] border-[#FFB547]'
              }`}
            >
              <div className="space-y-1">
                <p className="text-base font-bold">
                  {stepFeedback.passed
                    ? 'Step Passed! Checkpoint saved on this device.'
                    : `Keep practicing — aim for ${currentStep.minAccuracy}% accuracy and ${currentStep.minWpm} WPM.`}
                </p>
                <p className="text-sm font-mono-num">
                  Result: {Math.round(stepFeedback.wpm)} WPM · {Math.round(stepFeedback.accuracy)}% accuracy
                </p>
              </div>
              <div className="flex items-center gap-2">
                {activeStepIndex! + 1 < lesson.steps.length ? (
                  <button
                    type="button"
                    onClick={() => {
                      setStepFeedback(null);
                      setActiveStepIndex(activeStepIndex! + 1);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-[#3157D5] text-white text-sm font-semibold"
                  >
                    Next Step
                  </button>
                ) : nextLesson ? (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveStepIndex(null);
                      setStepFeedback(null);
                      navigate(`/lessons/${nextLesson.id}`);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-[#3157D5] text-white text-sm font-semibold"
                  >
                    Next Lesson: {nextLesson.title}
                  </button>
                ) : null}
              </div>
            </div>
          )}

          <KeyboardVisualizer focusKeys={lesson.focusKeys} activeKey={activeKey} />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-medium text-[#5B657C] dark:text-[#A4AAC7]">
                  {lesson.category} · {lesson.level} · {lesson.estimatedMinutes} min
                </p>
                <h1 className="text-3xl font-bold text-[#101B3D] dark:text-white">
                  {lesson.title}
                </h1>
                <p className="text-base text-[#5B657C] dark:text-[#A4AAC7]">{lesson.objective}</p>
              </div>

              {existingProgress?.status === 'completed' && (
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#BCFFE1] text-[#002116] text-sm font-semibold">
                  <Trophy className="w-4 h-4" />
                  <span>Completed ({Math.round(existingProgress.bestWpm ?? 0)} WPM)</span>
                </div>
              )}
            </div>

            {lesson.teaching && lesson.teaching.length > 0 && (
              <section className="rounded-2xl border border-[#DCE5F5] dark:border-[#3B4569] bg-[#F5F8FF] dark:bg-[#101B3D] p-5 sm:p-6 space-y-4" aria-labelledby="lesson-guide-title">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#3157D5] dark:text-[#26C6DA]">Beginner guide</p>
                  <h2 id="lesson-guide-title" className="text-lg font-bold text-[#101B3D] dark:text-white mt-1">Learn the technique first</h2>
                  <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7] mt-1">Read these instructions, then use the keyboard guide and exercises below.</p>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  {lesson.teaching.map((point, index) => (
                    <article key={point.title} className="rounded-xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#3B4569] p-4 space-y-2">
                      <h3 className="text-sm font-bold text-[#18233F] dark:text-white">{index + 1}. {point.title}</h3>
                      <p className="text-sm leading-relaxed text-[#5B657C] dark:text-[#A4AAC7]">{point.explanation}</p>
                      <p className="text-xs leading-relaxed font-semibold text-[#1F8A66] dark:text-[#35C99A]">Tip: {point.tip}</p>
                    </article>
                  ))}
                </div>
              </section>
            )}

            <KeyboardVisualizer focusKeys={lesson.focusKeys} />

            <div className="space-y-3">
              <h2 className="text-base font-bold text-[#101B3D] dark:text-white">
                Lesson Steps ({lesson.steps.length})
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {lesson.steps.map((step, idx) => {
                  const done = completedStepsSet.has(step.id);
                  return (
                    <div
                      key={step.id}
                      className="rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] p-4 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-semibold">
                          {idx + 1}. {step.title}
                        </p>
                        <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">
                          Goal: {step.minAccuracy}% accuracy · {step.minWpm} WPM
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setStepFeedback(null);
                          setActiveStepIndex(idx);
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-semibold ${
                          done
                            ? 'bg-[#BCFFE1] text-[#002116]'
                            : 'bg-[#3157D5] text-white hover:bg-[#2646b3]'
                        }`}
                      >
                        {done ? 'Practice Again' : 'Practice Step'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Link
                to="/lessons"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] text-sm font-semibold"
              >
                <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
                <span>Back to Lessons</span>
              </Link>

              <button
                type="button"
                onClick={() => {
                  setStepFeedback(null);
                  setActiveStepIndex(0);
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#3157D5] hover:bg-[#2646b3] text-white text-sm font-semibold"
              >
                <span>Start Lesson</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            </div>
          </div>

          {nextLesson && (
            <div className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">Up Next in Curriculum</p>
                <p className="text-base font-bold">{nextLesson.title}</p>
              </div>
              <Link
                to={`/lessons/${nextLesson.id}`}
                className="text-sm font-semibold text-[#3157D5] dark:text-[#6A89FF] hover:underline"
              >
                View Next Lesson
              </Link>
            </div>
          )}

          <AdSlot placement="lesson-overview-lower" />
        </div>
      )}
    </div>
  );
}
