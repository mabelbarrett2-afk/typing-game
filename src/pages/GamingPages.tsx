import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Gamepad2, Play, ShieldAlert, Trophy } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GAMES, getGameById } from '../data/games';
import { getGameSession } from '../services/storage';
import { GameArtwork } from '../components/GameArtwork';
import { GamePage } from '../features/games/GamePage';
import type { GameSessionRecord } from '../types';

/* Screen 11: Gaming Zone Hub (/games) */
export function GamingZoneHubPage() {
  const { gameSessions, summary } = useApp();
  const [filter, setFilter] = useState<'All Games' | 'Speed' | 'Accuracy' | 'Reflexes' | 'Challenge'>(
    'All Games'
  );

  const filtered = GAMES.filter(
    (g) => filter === 'All Games' || g.skillFocus === filter
  );

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-8 text-white">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#26C6DA]">
          3D Typing Games Zone · Saved on this device
        </p>
        <h1 className="text-3xl font-bold">Gaming Zone</h1>
        <p className="text-sm text-[#A4AAC7] max-w-2xl">
          Every keystroke drives real-time 3D movement, targeting, and timing inside WebGL. Scores and personal bests stay on this device.
        </p>
      </div>

      {/* Featured Banner */}
      <div className="rounded-2xl bg-[#172344] border border-[#2A375E] p-6 sm:p-8 grid lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-3">
          <p className="text-xs font-semibold text-[#FFB547]">Featured Arcade Typing Challenge</p>
          <h2 className="text-2xl font-bold">Typing Space Shooter</h2>
          <p className="text-sm text-[#A4AAC7]">
            Lock onto incoming enemy ships and type each word one letter at a time. Every correct letter fires a 3D laser; finish the word to destroy the ship and survive faster waves.
          </p>
          <div className="pt-1">
            <Link
              to="/games/space-shooter"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3157D5] hover:bg-[#2646b3] text-white text-sm font-semibold"
            >
              <Play className="w-4 h-4" />
              <span>Play Space Shooter</span>
            </Link>
          </div>
        </div>
        <div className="lg:col-span-5">
          <GameArtwork gameId="space-shooter" className="w-full h-44 rounded-xl border border-[#2A375E]" />
        </div>
      </div>

      {/* Local Game Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-xl bg-[#172344] border border-[#2A375E] p-4">
          <p className="text-xs text-[#A4AAC7]">Games Played</p>
          <p className="text-2xl font-bold font-mono-num mt-1">{summary.gamesPlayedCount}</p>
        </div>
        <div className="rounded-xl bg-[#172344] border border-[#2A375E] p-4">
          <p className="text-xs text-[#A4AAC7]">Best Score</p>
          <p className="text-2xl font-bold font-mono-num mt-1 text-[#FFB547]">
            {summary.bestGameScore > 0 ? summary.bestGameScore : '—'}
          </p>
        </div>
        <div className="rounded-xl bg-[#172344] border border-[#2A375E] p-4">
          <p className="text-xs text-[#A4AAC7]">Total Game Time</p>
          <p className="text-2xl font-bold font-mono-num mt-1">
            {summary.totalGameMinutes.toFixed(1)}m
          </p>
        </div>
        <div className="rounded-xl bg-[#172344] border border-[#2A375E] p-4">
          <p className="text-xs text-[#A4AAC7]">XP Earned</p>
          <p className="text-2xl font-bold font-mono-num mt-1 text-[#26C6DA]">
            {summary.totalXp} XP
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-[#172344] border border-[#2A375E] w-fit overflow-x-auto max-w-full">
        {(['All Games', 'Speed', 'Accuracy', 'Reflexes', 'Challenge'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              filter === cat ? 'bg-[#3157D5] text-white' : 'text-[#A4AAC7] hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Seven Game Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((game) => {
          const bestForGame = gameSessions
            .filter((s) => s.gameId === game.id && s.completed)
            .reduce((max, s) => Math.max(max, s.score), 0);
          return (
            <div
              key={game.id}
              className="rounded-2xl bg-[#172344] border border-[#2A375E] overflow-hidden flex flex-col justify-between"
            >
              <GameArtwork gameId={game.id} className="w-full h-40" />
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-xs text-[#26C6DA] font-semibold">
                    {game.skillFocus} · {game.difficulty} · {game.durationSeconds}s
                  </p>
                  <h2 className="text-lg font-bold">{game.title}</h2>
                  <p className="text-xs text-[#A4AAC7] leading-relaxed">{game.description}</p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#2A375E]">
                  <span className="text-xs font-mono-num text-[#FFB547]">
                    {bestForGame > 0 ? `Best: ${bestForGame}` : 'No score yet'}
                  </span>
                  <Link
                    to={game.route}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3157D5] hover:bg-[#2646b3] text-white text-xs font-semibold"
                  >
                    <Gamepad2 className="w-3.5 h-3.5" />
                    <span>Play</span>
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* Screens 12–18: Individual 3D Games */
export function CarRacingGamePage() {
  return <GamePage gameId="car-racing" />;
}
export function SubwayRunnerGamePage() {
  return <GamePage gameId="subway-runner" />;
}
export function FallingWordsGamePage() {
  return <GamePage gameId="falling-words" />;
}
export function SpaceShooterGamePage() {
  return <GamePage gameId="space-shooter" />;
}
export function AdventureGamePage() {
  return <GamePage gameId="adventure" />;
}
export function RhythmGamePage() {
  return <GamePage gameId="rhythm" />;
}
export function SixtySecondGamePage() {
  return <GamePage gameId="sixty-second" />;
}

/* Screen 19: Game Results (/games/results) */
export function GameResultsPage() {
  const [searchParams] = useSearchParams();
  const { gameSessions } = useApp();
  const resultId = searchParams.get('id');
  const [record, setRecord] = useState<GameSessionRecord | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    const found = gameSessions.find((g) => g.id === resultId);
    if (found) {
      setRecord(found);
      setLoaded(true);
      return;
    }
    if (resultId) {
      void getGameSession(resultId).then((rec) => {
        if (!active) return;
        setRecord(rec ?? null);
        setLoaded(true);
      });
    } else {
      const latest = gameSessions
        .filter((g) => g.completed)
        .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())[0];
      setRecord(latest ?? null);
      setLoaded(true);
    }
    return () => {
      active = false;
    };
  }, [resultId, gameSessions]);

  const bestScoreForGame = useMemo(() => {
    if (!record) return 0;
    return gameSessions
      .filter((g) => g.gameId === record.gameId && g.completed)
      .reduce((max, g) => Math.max(max, g.score), 0);
  }, [gameSessions, record]);

  if (!loaded) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-sm text-[#A4AAC7]">
        Loading saved game result...
      </div>
    );
  }

  if (!record) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4 text-white">
        <ShieldAlert className="w-10 h-10 text-[#FFB547] mx-auto" />
        <h1 className="text-2xl font-bold">Game Result Unavailable</h1>
        <p className="text-sm text-[#A4AAC7]">
          No saved game record was found for this link on this device.
        </p>
        <Link
          to="/games"
          className="inline-flex px-5 py-2.5 rounded-xl bg-[#3157D5] text-white text-sm font-semibold"
        >
          Back to Gaming Zone
        </Link>
      </div>
    );
  }

  const gameMeta = getGameById(record.gameId);
  const isPersonalBest = bestScoreForGame > 0 && record.score >= bestScoreForGame;

  const insight =
    record.accuracy >= 92
      ? 'Your accuracy was strongest in this run, keeping combos reliable.'
      : 'Try slowing slightly on longer words to raise precision and combo multipliers.';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6 text-white">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#26C6DA]">
            Game Complete · Saved on this device
          </p>
          <h1 className="text-3xl font-bold mt-0.5">{gameMeta?.title ?? '3D Game'} Results</h1>
        </div>
        {isPersonalBest && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FFB547] text-[#291800] text-sm font-bold">
            <Trophy className="w-4 h-4" />
            <span>New Local Best Score</span>
          </div>
        )}
      </div>

      <div className="rounded-2xl bg-[#172344] border border-[#2A375E] p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="rounded-xl bg-[#0B1228] p-4 border border-[#2A375E]">
            <p className="text-xs text-[#A4AAC7]">Final Score</p>
            <p className="text-3xl font-extrabold font-mono-num text-[#FFB547] mt-1">
              {record.score}
            </p>
          </div>
          <div className="rounded-xl bg-[#0B1228] p-4 border border-[#2A375E]">
            <p className="text-xs text-[#A4AAC7]">Typing Speed</p>
            <p className="text-3xl font-extrabold font-mono-num text-[#26C6DA] mt-1">
              {Math.round(record.wpm)} WPM
            </p>
          </div>
          <div className="rounded-xl bg-[#0B1228] p-4 border border-[#2A375E]">
            <p className="text-xs text-[#A4AAC7]">Accuracy</p>
            <p className="text-3xl font-extrabold font-mono-num text-[#35C99A] mt-1">
              {Math.round(record.accuracy)}%
            </p>
          </div>
          <div className="rounded-xl bg-[#0B1228] p-4 border border-[#2A375E]">
            <p className="text-xs text-[#A4AAC7]">Active Duration</p>
            <p className="text-2xl font-bold font-mono-num mt-2">
              {record.activeDurationSeconds.toFixed(1)}s
            </p>
          </div>
        </div>

        {/* Game-Specific Verified Metrics */}
        <div className="grid sm:grid-cols-3 gap-3 pt-2 border-t border-[#2A375E]">
          {Object.entries(record.metrics).map(([key, value]) => (
            <div key={key} className="rounded-xl bg-[#0B1228] px-4 py-3">
              <p className="text-xs text-[#A4AAC7] capitalize">
                {key.replace(/([A-Z])/g, ' $1').trim()}
              </p>
              <p className="text-base font-bold font-mono-num mt-0.5">{String(value)}</p>
            </div>
          ))}
        </div>

        <p className="text-sm text-[#DCE4FF]">{insight}</p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          {gameMeta && (
            <Link
              to={gameMeta.route}
              className="px-5 py-2.5 rounded-xl bg-[#3157D5] hover:bg-[#2646b3] text-white text-sm font-semibold"
            >
              Play Again
            </Link>
          )}
          <Link
            to="/games"
            className="px-5 py-2.5 rounded-xl border border-[#3B4569] text-sm font-semibold hover:bg-[#242F51]"
          >
            Choose Another Game
          </Link>
          <Link
            to="/progress"
            className="px-5 py-2.5 rounded-xl border border-[#3B4569] text-sm font-semibold hover:bg-[#242F51]"
          >
            View Progress
          </Link>
        </div>
      </div>
    </div>
  );
}
