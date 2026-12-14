import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BarChart3,
  CheckCircle2,
  Flame,
  Gamepad2,
  History,
  Lock,
  Search,
  Target,
  Trash2,
  Trophy,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ACHIEVEMENTS } from '../data/achievements';
import { LESSONS, getLessonById } from '../data/lessons';
import { getGameById } from '../data/games';
import { getLocalDateKey } from '../services/analytics';
import { analyzeWeakKeys } from '../services/typing';
import { AdSlot } from '../components/AdSlot';
import { ConfirmDialog } from '../components/ConfirmDialog';

/* Screen 20: Progress Overview (/progress) */
export function ProgressOverviewPage() {
  const { summary, lessonProgress, achievements, tr } = useApp();
  const completedLessons = lessonProgress.filter((l) => l.status === 'completed').length;
  const unlockedSet = new Set(achievements.map((a) => a.achievementId));

  const categories = Array.from(new Set(LESSONS.map((l) => l.category)));

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#5B657C] dark:text-[#A4AAC7]">
            {tr('local.savedNote')} · Learning &amp; Game Time Separated
          </p>
          <h1 className="text-3xl font-bold text-[#101B3D] dark:text-white mt-0.5">
            Progress Overview
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/progress/analytics"
            className="px-4 py-2 rounded-xl bg-[#3157D5] text-white text-sm font-semibold"
          >
            Detailed Analytics
          </Link>
          <Link
            to="/history"
            className="px-4 py-2 rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-white dark:bg-[#172344] text-sm font-semibold"
          >
            Records &amp; History
          </Link>
        </div>
      </div>

      {/* Separated Learning vs Game Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        {[
          { label: 'Current WPM', value: summary.currentWpm > 0 ? Math.round(summary.currentWpm) : '—' },
          {
            label: 'Weighted Accuracy',
            value: summary.weightedAccuracy > 0 ? `${Math.round(summary.weightedAccuracy)}%` : '—',
          },
          { label: 'Practice Time', value: `${summary.totalPracticeMinutes.toFixed(1)}m` },
          { label: 'Lessons Done', value: `${completedLessons}/${LESSONS.length}` },
          { label: 'Games Played', value: `${summary.gamesPlayedCount}` },
          { label: 'Total XP', value: `${summary.totalXp}` },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-4"
          >
            <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">{item.label}</p>
            <p className="text-2xl font-bold font-mono-num mt-1">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Curriculum Category Breakdown */}
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-6 space-y-4">
          <h2 className="text-lg font-bold">Learning Progress by Category</h2>
          <div className="space-y-3">
            {categories.map((cat) => {
              const totalInCat = LESSONS.filter((l) => l.category === cat);
              const doneInCat = totalInCat.filter((l) =>
                lessonProgress.some((p) => p.lessonId === l.id && p.status === 'completed')
              ).length;
              const pct = Math.round((doneInCat / totalInCat.length) * 100);
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>{cat}</span>
                    <span className="font-mono-num">
                      {doneInCat} / {totalInCat.length}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#EEF0FF] dark:bg-[#0B1228] overflow-hidden">
                    <div className="h-full bg-[#3157D5] dark:bg-[#26C6DA]" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Achievements Preview */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Achievements</h2>
            <Link to="/achievements" className="text-xs font-semibold text-[#3157D5] hover:underline">
              View All ({unlockedSet.size}/{ACHIEVEMENTS.length})
            </Link>
          </div>

          {unlockedSet.size === 0 ? (
            <div className="rounded-xl bg-[#F5F7FC] dark:bg-[#0B1228] p-5 text-center space-y-2">
              <p className="text-sm font-semibold">No achievements unlocked yet</p>
              <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">
                Finish your first practice prompt or 3D game to earn your first badge.
              </p>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {ACHIEVEMENTS.filter((a) => unlockedSet.has(a.id))
                .slice(0, 4)
                .map((ach) => (
                  <li
                    key={ach.id}
                    className="rounded-xl bg-[#F5F7FC] dark:bg-[#0B1228] px-4 py-3 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2.5">
                      <Award className="w-4 h-4 text-[#FFB547]" />
                      <span className="text-sm font-semibold">{ach.title}</span>
                    </div>
                    <span className="text-xs font-mono-num text-[#3157D5] dark:text-[#26C6DA]">
                      +{ach.xpReward} XP
                    </span>
                  </li>
                ))}
            </ul>
          )}

          <div className="flex flex-wrap gap-2 pt-2">
            <Link
              to="/lessons"
              className="px-4 py-2 rounded-xl bg-[#3157D5] text-white text-xs font-semibold"
            >
              Continue Learning
            </Link>
            <Link
              to="/games"
              className="px-4 py-2 rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] text-xs font-semibold"
            >
              Play a Game
            </Link>
          </div>
        </div>
      </div>

      <AdSlot placement="progress-overview-lower" />
    </div>
  );
}

/* Screen 21: Detailed Analytics (/progress/analytics) */
export function DetailedAnalyticsPage() {
  const { typingSessions, gameSessions } = useApp();
  const [range, setRange] = useState<'7d' | '30d' | 'all'>('30d');

  const filteredTyping = useMemo(() => {
    const now = Date.now();
    const cutoff =
      range === '7d' ? now - 7 * 86400000 : range === '30d' ? now - 30 * 86400000 : 0;
    return typingSessions
      .filter((s) => s.completed && new Date(s.completedAt).getTime() >= cutoff)
      .sort((a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime());
  }, [typingSessions, range]);

  const filteredGames = useMemo(() => {
    const now = Date.now();
    const cutoff =
      range === '7d' ? now - 7 * 86400000 : range === '30d' ? now - 30 * 86400000 : 0;
    return gameSessions.filter((g) => g.completed && new Date(g.completedAt).getTime() >= cutoff);
  }, [gameSessions, range]);

  const weakKeys = useMemo(() => analyzeWeakKeys(filteredTyping, 3).slice(0, 6), [filteredTyping]);
  const maxWpm = Math.max(10, ...filteredTyping.map((s) => s.wpm));

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#101B3D] dark:text-white">Detailed Analytics</h1>
          <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7]">
            Trends derived strictly from completed sessions stored on this device.
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E]">
          {[
            { id: '7d', label: '7 Days' },
            { id: '30d', label: '30 Days' },
            { id: 'all', label: 'All Time' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setRange(opt.id as '7d' | '30d' | 'all')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
                range === opt.id ? 'bg-[#3157D5] text-white' : 'text-[#5B657C] dark:text-[#A4AAC7]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {filteredTyping.length === 0 && filteredGames.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-12 text-center space-y-4">
          <BarChart3 className="w-10 h-10 text-[#3157D5] mx-auto" />
          <h2 className="text-xl font-bold">No analytics data for this time range</h2>
          <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7] max-w-md mx-auto">
            Complete a typing practice session, timed test, or 3D game to generate local WPM and accuracy trends.
          </p>
          <Link
            to="/practice"
            className="inline-flex px-5 py-2.5 rounded-xl bg-[#3157D5] text-white text-sm font-semibold"
          >
            Start a Practice Session
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-6 space-y-4">
            <h2 className="text-lg font-bold">WPM &amp; Accuracy Trend (Recent Sessions)</h2>
            {filteredTyping.length === 0 ? (
              <p className="text-sm text-[#5B657C]">No completed lesson/practice/test sessions yet.</p>
            ) : (
              <div className="space-y-2.5">
                {filteredTyping.slice(-10).map((s) => (
                  <div key={s.id} className="grid grid-cols-12 items-center gap-3 text-xs">
                    <span className="col-span-3 truncate text-[#5B657C] dark:text-[#A4AAC7] capitalize">
                      {s.kind} · {new Date(s.completedAt).toLocaleDateString()}
                    </span>
                    <div className="col-span-6 h-3 rounded-full bg-[#EEF0FF] dark:bg-[#0B1228] overflow-hidden">
                      <div
                        className="h-full bg-[#3157D5] dark:bg-[#26C6DA]"
                        style={{ width: `${Math.min(100, (s.wpm / maxWpm) * 100)}%` }}
                      />
                    </div>
                    <span className="col-span-3 text-end font-mono-num font-semibold">
                      {Math.round(s.wpm)} WPM · {Math.round(s.accuracy)}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-6 space-y-4">
            <h2 className="text-lg font-bold">Weak-Key Analysis &amp; Breakdown</h2>
            {weakKeys.length === 0 ? (
              <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7]">
                Complete more practice characters so per-key accuracy can be reliably analyzed.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                {weakKeys.map((wk) => (
                  <div
                    key={wk.key}
                    className="rounded-xl bg-[#F5F7FC] dark:bg-[#0B1228] p-3 flex items-center justify-between"
                  >
                    <span className="font-mono-num font-bold text-base">
                      {wk.key.toUpperCase()}
                    </span>
                    <span className="text-xs font-mono-num text-[#E45B68]">
                      {Math.round(wk.accuracy)}% ({wk.errors} err)
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-4 border-t border-[#E4E9F2] dark:border-[#2A375E] text-xs space-y-1 text-[#5B657C] dark:text-[#A4AAC7]">
              <p>Typing sessions in range: {filteredTyping.length}</p>
              <p>3D game sessions in range: {filteredGames.length}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* Screen 22: Achievements & Rewards (/achievements) */
export function AchievementsPage() {
  const { achievements, summary, tr } = useApp();
  const [cat, setCat] = useState<'All' | 'Learning' | 'Accuracy' | 'Speed' | 'Consistency' | 'Gaming'>(
    'All'
  );

  const unlockedMap = new Map(achievements.map((a) => [a.achievementId, a]));
  const list = ACHIEVEMENTS.filter((a) => cat === 'All' || a.category === cat);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">{tr('local.savedNote')}</p>
          <h1 className="text-3xl font-bold text-[#101B3D] dark:text-white">
            Achievements &amp; Rewards
          </h1>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] px-5 py-3 flex items-center gap-6">
          <div>
            <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">XP Balance</p>
            <p className="text-xl font-bold font-mono-num text-[#3157D5] dark:text-[#6A89FF]">
              {summary.totalXp} XP
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">Coins</p>
            <p className="text-xl font-bold font-mono-num text-[#B26A00] dark:text-[#FFB547]">
              {summary.totalCoins}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] w-fit overflow-x-auto max-w-full">
        {(['All', 'Learning', 'Accuracy', 'Speed', 'Consistency', 'Gaming'] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
              cat === c ? 'bg-[#3157D5] text-white' : 'text-[#5B657C] dark:text-[#A4AAC7]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {list.map((ach) => {
          const unlocked = unlockedMap.get(ach.id);
          return (
            <div
              key={ach.id}
              className={`rounded-2xl border p-5 space-y-3 ${
                unlocked
                  ? 'bg-white dark:bg-[#172344] border-[#35C99A]'
                  : 'bg-white/60 dark:bg-[#172344]/60 border-[#E4E9F2] dark:border-[#2A375E]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-[#5B657C] dark:text-[#A4AAC7]">
                    {ach.category} · +{ach.xpReward} XP · +{ach.coinReward} Coins
                  </p>
                  <h2 className="text-base font-bold text-[#101B3D] dark:text-white">
                    {ach.title}
                  </h2>
                </div>
                {unlocked ? (
                  <CheckCircle2 className="w-5 h-5 text-[#35C99A] shrink-0" />
                ) : (
                  <Lock className="w-5 h-5 text-[#68738A] shrink-0" />
                )}
              </div>
              <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7] leading-relaxed">
                {ach.requirementText}
              </p>
              <p className="text-xs font-semibold">
                {unlocked
                  ? `Earned on ${new Date(unlocked.unlockedAt).toLocaleDateString()}`
                  : 'Locked — keep practicing'}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* Screen 23: Daily Goals & Challenges (/daily-goals) */
export function DailyGoalsPage() {
  const { summary, typingSessions, gameSessions, lessonProgress } = useApp();
  const todayKey = getLocalDateKey(new Date());

  const todayLessons = lessonProgress.filter(
    (l) => l.status === 'completed' && l.completedAt && getLocalDateKey(l.completedAt) === todayKey
  ).length;
  const todayGames = gameSessions.filter(
    (g) => g.completed && getLocalDateKey(g.completedAt) === todayKey
  ).length;
  const todayPracticeOrTest = typingSessions.filter(
    (s) => s.completed && getLocalDateKey(s.completedAt) === todayKey
  ).length;

  const missions = [
    {
      title: 'Practice for at least 5 active minutes today',
      done: summary.todayPracticeMinutes >= 5,
      progress: `${summary.todayPracticeMinutes.toFixed(1)} / 5 min`,
    },
    {
      title: 'Complete 1 typing lesson, practice, or test session',
      done: todayPracticeOrTest >= 1 || todayLessons >= 1,
      progress: `${todayPracticeOrTest} completed`,
    },
    {
      title: 'Play 1 3D typing game session',
      done: todayGames >= 1,
      progress: `${todayGames} played`,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#101B3D] dark:text-white">
            Daily Goals &amp; Challenges
          </h1>
          <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7]">
            Your daily practice target counts active lesson, practice, and test minutes only.
          </p>
        </div>
        <Link
          to="/settings"
          className="px-4 py-2 rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-white dark:bg-[#172344] text-sm font-semibold"
        >
          Change Goal ({summary.dailyGoalMinutes} min)
        </Link>
      </div>

      {/* Main Goal Progress Card */}
      <div className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#EEF0FF] dark:bg-[#242F51] flex items-center justify-center text-[#3157D5] dark:text-[#26C6DA]">
              <Target className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7]">Today’s Practice Progress</p>
              <p className="text-2xl font-bold font-mono-num">
                {summary.todayPracticeMinutes.toFixed(1)} / {summary.dailyGoalMinutes} minutes
              </p>
            </div>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FFEEDD] text-[#291800] text-sm font-bold">
            <Flame className="w-4 h-4 text-[#B26A00]" />
            <span>{summary.currentStreakDays}-Day Local Streak</span>
          </div>
        </div>

        <div className="h-3.5 rounded-full bg-[#EEF0FF] dark:bg-[#0B1228] overflow-hidden">
          <div
            className="h-full bg-[#35C99A] transition-all"
            style={{ width: `${summary.dailyGoalPercent}%` }}
          />
        </div>
      </div>

      {/* Daily Missions */}
      <div className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-6 space-y-4">
        <h2 className="text-lg font-bold">Today’s Missions</h2>
        <div className="space-y-3">
          {missions.map((m) => (
            <div
              key={m.title}
              className="rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] p-4 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                <CheckCircle2
                  className={`w-5 h-5 shrink-0 ${
                    m.done ? 'text-[#35C99A]' : 'text-[#CBD4E6] dark:text-[#3B4569]'
                  }`}
                />
                <span className="text-sm font-semibold">{m.title}</span>
              </div>
              <span className="text-xs font-mono-num text-[#5B657C] dark:text-[#A4AAC7]">
                {m.done ? 'Completed' : m.progress}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            to="/practice"
            className="px-5 py-2.5 rounded-xl bg-[#3157D5] text-white text-sm font-semibold"
          >
            Start Practice
          </Link>
          <Link
            to="/games"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] text-sm font-semibold"
          >
            <Gamepad2 className="w-4 h-4 text-[#26C6DA]" />
            <span>Play a Game</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

/* Screen 24: Personal Records & History (/history) */
export function HistoryPage() {
  const { typingSessions, gameSessions, summary, wipeHistory } = useApp();
  const [filter, setFilter] = useState<'all' | 'lesson' | 'practice' | 'test' | 'game'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const combined = useMemo(() => {
    const tRows = typingSessions.map((s) => ({
      id: s.id,
      kind: s.kind,
      title:
        s.kind === 'lesson'
          ? getLessonById(s.lessonId)?.title ?? 'Lesson'
          : s.kind === 'test'
            ? `Timed Test (${s.difficulty ?? 'standard'})`
            : `Practice (${s.mode ?? 'words'})`,
      durationSec: s.activeDurationSeconds,
      resultText: `${Math.round(s.wpm)} WPM · ${Math.round(s.accuracy)}%`,
      date: s.completedAt,
      link: s.kind === 'test' ? `/tests/results?id=${encodeURIComponent(s.id)}` : null,
    }));
    const gRows = gameSessions.map((g) => ({
      id: g.id,
      kind: 'game' as const,
      title: getGameById(g.gameId)?.title ?? '3D Game',
      durationSec: g.activeDurationSeconds,
      resultText: `Score ${g.score} · ${Math.round(g.wpm)} WPM`,
      date: g.completedAt,
      link: `/games/results?id=${encodeURIComponent(g.id)}`,
    }));

    const q = searchQuery.trim().toLowerCase();
    return [...tRows, ...gRows]
      .filter((r) => filter === 'all' || r.kind === filter)
      .filter(
        (r) =>
          !q ||
          r.title.toLowerCase().includes(q) ||
          r.kind.toLowerCase().includes(q) ||
          r.resultText.toLowerCase().includes(q)
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [typingSessions, gameSessions, filter, searchQuery]);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#101B3D] dark:text-white">
            Personal Records &amp; History
          </h1>
          <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7]">
            Local personal bests and chronological session log on this device.
          </p>
        </div>
        {(typingSessions.length > 0 || gameSessions.length > 0) && (
          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#E45B68] text-[#E45B68] text-sm font-semibold hover:bg-[#FFEDEC]"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {/* Personal Bests */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Highest WPM', value: summary.bestWpm > 0 ? `${Math.round(summary.bestWpm)} WPM` : '—' },
          {
            label: 'Weighted Accuracy',
            value: summary.weightedAccuracy > 0 ? `${Math.round(summary.weightedAccuracy)}%` : '—',
          },
          {
            label: 'Longest Session',
            value:
              summary.longestPracticeMinutes > 0
                ? `${summary.longestPracticeMinutes.toFixed(1)} min`
                : '—',
          },
          {
            label: 'Highest Game Score',
            value: summary.bestGameScore > 0 ? String(summary.bestGameScore) : '—',
          },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-5"
          >
            <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7] flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-[#FFB547]" />
              <span>{card.label}</span>
            </p>
            <p className="text-2xl font-bold font-mono-num mt-1">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] w-fit overflow-x-auto max-w-full">
          {[
            { id: 'all', label: 'All Activity' },
            { id: 'lesson', label: 'Lessons' },
            { id: 'practice', label: 'Practice' },
            { id: 'test', label: 'Tests' },
            { id: 'game', label: 'Games' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as typeof filter)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                filter === tab.id ? 'bg-[#3157D5] text-white' : 'text-[#5B657C] dark:text-[#A4AAC7]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#68738A] absolute start-3.5 top-1/2 -translate-y-1/2" />
          <label htmlFor="history-search" className="sr-only">
            Search activity history
          </label>
          <input
            id="history-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by activity or metric..."
            className="w-full rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-white dark:bg-[#172344] ps-10 pe-3.5 py-2 text-xs outline-none focus:border-[#3157D5]"
          />
        </div>
      </div>

      {combined.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] p-12 text-center space-y-3">
          <History className="w-10 h-10 text-[#3157D5] mx-auto" />
          <h2 className="text-lg font-bold">No activity recorded yet</h2>
          <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7]">
            Your lessons, practice prompts, timed tests, and 3D games will appear here.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#2A375E] divide-y divide-[#E4E9F2] dark:divide-[#2A375E]">
          {combined.map((row) => (
            <div
              key={row.id}
              className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div>
                <p className="text-sm font-bold">{row.title}</p>
                <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7] capitalize">
                  {row.kind} · {new Date(row.date).toLocaleString()} · {row.durationSec.toFixed(1)}s
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm font-mono-num font-semibold text-[#3157D5] dark:text-[#26C6DA]">
                  {row.resultText}
                </span>
                {row.link && (
                  <Link to={row.link} className="text-xs font-semibold hover:underline">
                    View Result
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear local session history?"
        description="This permanently deletes your saved typing sessions, game scores, and daily activity from this device."
        confirmLabel="Clear History"
        destructive
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={async () => {
          await wipeHistory();
          setConfirmClearOpen(false);
        }}
      />
    </div>
  );
}
