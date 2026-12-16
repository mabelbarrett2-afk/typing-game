import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Camera,
  Flame,
  Heart,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useApp } from '../../context/AppContext';
import { GAME_WORD_BANKS, getGameById } from '../../data/games';
import { soundService } from '../../services/audio';
import { computeTypingMetrics } from '../../services/typing';
import type { GameId, GameSessionRecord, GraphicsQuality } from '../../types';
import {
  ThreeGameCanvas,
  type LiveGameState,
  type ProjectedLabel,
} from './ThreeGameCanvas';
import type { CameraPreset } from './threeWorlds';

interface GamePageProps {
  gameId: GameId;
}

type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

function pickWord(pool: string[]): string {
  return pool[Math.floor(Math.random() * pool.length)];
}

export function GamePage({ gameId }: GamePageProps) {
  const game = getGameById(gameId)!;
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { settings, updateSettings, recordGameSession } = useApp();

  const autostart = searchParams.get('autostart') === '1';

  const [phase, setPhase] = useState<GamePhase>(autostart ? 'playing' : 'title');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('chase');
  const [confirmExitOpen, setConfirmExitOpen] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  // HUD display state (throttled / discrete updates, never 60Hz setState from rAF)
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(game.durationSeconds);
  const [activeSeconds, setActiveSeconds] = useState(0);
  const [correctChars, setCorrectChars] = useState(0);
  const [totalTypedChars, setTotalTypedChars] = useState(0);
  const [currentPrompt, setCurrentPrompt] = useState(() =>
    gameId === 'subway-runner' ? 'LEFT' : pickWord(GAME_WORD_BANKS.easy)
  );
  const [typedInput, setTypedInput] = useState('');
  const [labels, setLabels] = useState<ProjectedLabel[]>([]);
  const [statusMessage, setStatusMessage] = useState('');

  // Game-specific measurable metrics
  const [nitroCharge, setNitroCharge] = useState(0);
  const [nitroActivations, setNitroActivations] = useState(0);
  const [distanceMeters, setDistanceMeters] = useState(0);
  const [itemsCollected, setItemsCollected] = useState(0);
  const [clearedCount, setClearedCount] = useState(0);
  const [missedCount, setMissedCount] = useState(0);
  const [rhythmPerfect, setRhythmPerfect] = useState(0);
  const [rhythmGood, setRhythmGood] = useState(0);
  const [rhythmMiss, setRhythmMiss] = useState(0);
  const [rhythmStage, setRhythmStage] = useState<'Pulse' | 'Focus' | 'Momentum'>('Pulse');

  const inputRef = useRef<HTMLInputElement | null>(null);
  const completionGuardRef = useRef(false);
  const startedAtRef = useRef(new Date().toISOString());

function createInitialEntities(gameId: GameId): LiveGameState['entities'] {
  const wordPool = GAME_WORD_BANKS.easy;
  if (gameId === 'falling-words') {
    return [
      { id: 'fw-1', word: pickWord(wordPool), x: -2.4, y: 2.2, z: -12, kind: 'orb', locked: true },
      { id: 'fw-2', word: pickWord(GAME_WORD_BANKS.medium), x: 0.4, y: 2.6, z: -18, kind: 'orb' },
      { id: 'fw-3', word: pickWord(wordPool), x: 2.6, y: 2.0, z: -24, kind: 'orb' },
    ];
  }
  if (gameId === 'space-shooter') {
    return [
      { id: 'ss-1', word: pickWord(wordPool), x: -3.2, y: 1.4, z: -14, kind: 'enemy', locked: true },
      { id: 'ss-2', word: pickWord(GAME_WORD_BANKS.easy), x: 0, y: 2.4, z: -21, kind: 'enemy' },
      { id: 'ss-3', word: pickWord(GAME_WORD_BANKS.medium), x: 3.2, y: 1.5, z: -27, kind: 'enemy' },
    ];
  }
  if (gameId === 'subway-runner') {
    return [
      { id: 'sr-b1', word: '', x: 0, y: 0.55, z: -18, lane: 0, kind: 'barrier' },
      { id: 'sr-c1', word: '', x: 2.2, y: 0.9, z: -14, lane: 1, kind: 'coin' },
    ];
  }
  if (gameId === 'adventure') {
    return [
      { id: 'adv-g1', word: '', x: 0, y: 0, z: -10, kind: 'gate' },
      { id: 'adv-c1', word: '', x: 0, y: 1.1, z: -10, kind: 'coin' },
    ];
  }
  if (gameId === 'rhythm') {
    return [{ id: 'ry-1', word: '', x: 0, y: 2.35, z: -14, kind: 'ring' }];
  }
  return [];
}

  const liveStateRef = useRef<LiveGameState>({
    gameId,
    active: autostart,
    paused: false,
    playerLane: 0,
    playerAction: 'run',
    actionTimer: 0,
    speedMultiplier: 1,
    nitroActive: false,
    pulsePower: 0,
    entities: createInitialEntities(gameId),
    progressSteps: 0,
    rhythmPhase: 0,
    burstToken: 0,
    shotToken: 0,
  });

  // Sync body dataset state for testing and accessibility
  useEffect(() => {
    document.body.dataset.state = phase;
    return () => {
      delete document.body.dataset.state;
      soundService.stopAmbientPulse();
    };
  }, [phase]);

  // Ambient music pulse when playing and enabled
  useEffect(() => {
    if (phase === 'playing' && settings.musicEnabled) {
      soundService.startAmbientPulse(true);
    } else {
      soundService.stopAmbientPulse();
    }
  }, [phase, settings.musicEnabled]);

  const initWorldEntities = useCallback(() => {
    const wordPool = GAME_WORD_BANKS.easy;
    liveStateRef.current = {
      gameId,
      active: true,
      paused: false,
      playerLane: 0,
      playerAction: 'run',
      actionTimer: 0,
      speedMultiplier: 1,
      nitroActive: false,
      pulsePower: 0,
      entities: createInitialEntities(gameId),
      progressSteps: 0,
      rhythmPhase: 0,
      burstToken: 0,
      shotToken: 0,
    };

    if (gameId === 'subway-runner') {
      setCurrentPrompt('LEFT');
    } else if (gameId === 'adventure') {
      setCurrentPrompt(pickWord(GAME_WORD_BANKS.medium));
    } else {
      setCurrentPrompt(pickWord(wordPool));
    }
  }, [gameId]);

  useEffect(() => {
    if (autostart) {
      inputRef.current?.focus();
    }
  }, [autostart]);

  const finishGame = useCallback(
    async (reason: 'completed' | 'lives-lost') => {
      if (completionGuardRef.current) return;
      completionGuardRef.current = true;
      liveStateRef.current.active = false;
      liveStateRef.current.paused = true;
      setPhase('gameover');
      soundService.stopAmbientPulse();

      const elapsed = Math.max(1, activeSeconds);
      const metrics = computeTypingMetrics(
        'a'.repeat(correctChars),
        'a'.repeat(correctChars) + 'x'.repeat(Math.max(0, totalTypedChars - correctChars)),
        elapsed
      );

      let gameSpecific: Record<string, number | string | boolean> = {
        outcome: reason === 'completed' ? 'Session Completed' : 'Out of Lives',
      };

      if (gameId === 'car-racing') {
        gameSpecific = {
          distanceTravelled: `${Math.round(distanceMeters)} m`,
          nitroActivations,
          wordsCompleted: clearedCount,
        };
      } else if (gameId === 'subway-runner') {
        gameSpecific = {
          distance: `${Math.round(distanceMeters)} m`,
          itemsCollected,
          obstaclesCleared: clearedCount,
          obstaclesMissed: missedCount,
          livesRemaining: lives,
        };
      } else if (gameId === 'falling-words') {
        gameSpecific = {
          level: Math.max(1, Math.floor(clearedCount / 5) + 1),
          wordsCleared: clearedCount,
          wordsMissed: missedCount,
          livesRemaining: lives,
        };
      } else if (gameId === 'space-shooter') {
        gameSpecific = {
          wave: Math.max(1, Math.floor(clearedCount / 5) + 1),
          enemiesCleared: clearedCount,
          enemiesMissed: missedCount,
          shieldsRemaining: lives,
        };
      } else if (gameId === 'adventure') {
        gameSpecific = {
          stage: Math.max(1, Math.floor(clearedCount / 3) + 1),
          objectivesCompleted: clearedCount,
          itemsCollected,
        };
      } else if (gameId === 'rhythm') {
        const totalBeats = rhythmPerfect + rhythmGood + rhythmMiss;
        const timingAccuracy =
          totalBeats > 0 ? Math.round(((rhythmPerfect + rhythmGood * 0.6) / totalBeats) * 100) : 0;
        gameSpecific = {
          stage: rhythmStage,
          timingAccuracy: `${timingAccuracy}%`,
          maxCombo,
          perfectHits: rhythmPerfect,
          goodHits: rhythmGood,
          misses: rhythmMiss,
        };
      } else {
        gameSpecific = {
          wordsCompleted: clearedCount,
          completedDurationSeconds: Math.min(60, Math.round(elapsed)),
        };
      }

      const id =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `game-${Date.now()}`;

      const record: GameSessionRecord = {
        id,
        gameId,
        startedAt: startedAtRef.current,
        completedAt: new Date().toISOString(),
        activeDurationSeconds: Number(elapsed.toFixed(2)),
        score,
        correctCharacters: correctChars,
        incorrectCharacters: Math.max(0, totalTypedChars - correctChars),
        totalTypedCharacters: totalTypedChars,
        wpm: metrics.wpm,
        accuracy: metrics.accuracy,
        completed: true,
        metrics: gameSpecific,
      };

      await recordGameSession(record);
      navigate(`/games/results?id=${encodeURIComponent(id)}`, { replace: true });
    },
    [
      activeSeconds,
      clearedCount,
      correctChars,
      distanceMeters,
      gameId,
      itemsCollected,
      lives,
      maxCombo,
      missedCount,
      navigate,
      nitroActivations,
      recordGameSession,
      rhythmGood,
      rhythmMiss,
      rhythmPerfect,
      rhythmStage,
      score,
      totalTypedChars,
    ]
  );

  // Refs for simulation loop so timer interval stays stable
  const finishRef = useRef(finishGame);
  finishRef.current = finishGame;

  // Game simulation tick (10Hz discrete HUD & world logic; completely frozen when paused)
  useEffect(() => {
    if (phase !== 'playing') return;

    const tickMs = 100;
    const id = window.setInterval(() => {
      const st = liveStateRef.current;
      if (!st.active || st.paused) return;

      setActiveSeconds((s) => s + 0.1);
      setTimeRemaining((prev) => {
        const next = Math.max(0, Number((prev - 0.1).toFixed(1)));
        if (next <= 0) {
          void finishRef.current('completed');
        }
        return next;
      });

      if (gameId === 'car-racing') {
        const gain = st.nitroActive ? 4.2 : 1.6 * st.speedMultiplier;
        setDistanceMeters((d) => d + gain);
        if (st.nitroActive) {
          setNitroCharge((c) => {
            const next = Math.max(0, c - 4);
            if (next === 0) st.nitroActive = false;
            return next;
          });
        }
      }

      if (gameId === 'subway-runner') {
        setDistanceMeters((d) => d + 1.8 * st.speedMultiplier);
        if (st.actionTimer > 0) {
          st.actionTimer = Math.max(0, st.actionTimer - 0.1);
          if (st.actionTimer === 0) st.playerAction = 'run';
        }
        const updatedEntities: LiveGameState['entities'] = [];
        for (const ent of st.entities) {
          const nextZ = ent.z + 0.75 * st.speedMultiplier;
          if (nextZ >= 1.5 && nextZ <= 2.6 && ent.lane === st.playerLane) {
            if (ent.kind === 'coin') {
              setItemsCollected((c) => c + 1);
              setScore((sc) => sc + 75);
              soundService.playSuccess(settings.soundEffectsEnabled);
              continue;
            }
            if (ent.kind === 'barrier' && st.playerAction !== 'jump' && st.playerAction !== 'slide') {
              soundService.playImpact(settings.soundEffectsEnabled);
              setMissedCount((m) => m + 1);
              setCombo(0);
              setStatusMessage('Obstacle hit! Use JUMP or switch lane.');
              setLives((lv) => {
                const nextLv = lv - 1;
                if (nextLv <= 0) void finishRef.current('lives-lost');
                return nextLv;
              });
              continue;
            }
          }
          if (nextZ > 4.5) {
            if (ent.kind === 'barrier') setClearedCount((c) => c + 1);
            continue;
          }
          updatedEntities.push({ ...ent, z: nextZ });
        }
        if (updatedEntities.length < 3) {
          const lane = Math.floor(Math.random() * 3) - 1;
          const isCoin = Math.random() < 0.45;
          updatedEntities.push({
            id: `sr-${Date.now()}-${Math.random()}`,
            word: '',
            x: lane * 2.2,
            y: isCoin ? 0.9 : 0.55,
            z: -24,
            lane,
            kind: isCoin ? 'coin' : 'barrier',
          });
        }
        st.entities = updatedEntities;
      }

      if (gameId === 'falling-words' || gameId === 'space-shooter') {
        const shooterWave = Math.floor(st.progressSteps / 5);
        const speed =
          gameId === 'falling-words'
            ? 0.28
            : 0.24 + Math.min(0.14, shooterWave * 0.035);
        const limitZ = gameId === 'falling-words' ? 2.4 : 2.2;
        const kept: LiveGameState['entities'] = [];
        for (const ent of st.entities) {
          const nextZ = ent.z + speed;
          if (nextZ >= limitZ) {
            soundService.playImpact(settings.soundEffectsEnabled);
            setMissedCount((m) => m + 1);
            setCombo(0);
            setStatusMessage(`Missed "${ent.word}"!`);
            setLives((lv) => {
              const nextLv = lv - 1;
              if (nextLv <= 0) void finishRef.current('lives-lost');
              return nextLv;
            });
            continue;
          }
          kept.push({ ...ent, z: nextZ });
        }
        const desired =
          gameId === 'falling-words' ? 3 : Math.min(6, 3 + Math.floor(shooterWave / 2));
        while (kept.length < desired) {
          const pool =
            gameId === 'space-shooter' && shooterWave >= 2
              ? GAME_WORD_BANKS.hard
              : Math.random() < 0.55
                ? GAME_WORD_BANKS.easy
                : GAME_WORD_BANKS.medium;
          const occupiedColumns = kept.map((entity) => Math.round(entity.x * 2) / 2);
          const possibleX = [-3.4, -1.7, 0, 1.7, 3.4].filter(
            (x) => !occupiedColumns.includes(x)
          );
          const x =
            possibleX.length > 0
              ? possibleX[Math.floor(Math.random() * possibleX.length)]
              : (Math.random() - 0.5) * 6.4;
          kept.push({
            id: `${gameId}-${Date.now()}-${Math.random()}`,
            word: pickWord(pool),
            x,
            y: gameId === 'falling-words' ? 2.1 : 1.15 + Math.random() * 1.8,
            z: -22 - Math.random() * 8,
            kind: gameId === 'falling-words' ? 'orb' : 'enemy',
            locked: gameId === 'falling-words' ? kept.length === 0 : false,
          });
        }
        if (gameId === 'space-shooter' && !kept.some((entity) => entity.locked)) {
          const nearest = kept.reduce<LiveGameState['entities'][number] | null>(
            (best, entity) => (!best || entity.z > best.z ? entity : best),
            null
          );
          if (nearest) nearest.locked = true;
        }
        st.entities = kept;
      }

      if (gameId === 'rhythm') {
        const ringSpeed = rhythmStage === 'Momentum' ? 0.78 : rhythmStage === 'Focus' ? 0.62 : 0.48;
        st.rhythmPhase = (st.rhythmPhase + 0.05) % 1;
        const rings = st.entities
          .map((r) => ({ ...r, z: r.z + ringSpeed }))
          .filter((r) => r.z <= 4.5);
        if (rings.length === 0) {
          rings.push({
            id: `ry-${Date.now()}`,
            word: '',
            x: 0,
            y: 2.35,
            z: -15,
            kind: 'ring',
          });
        }
        st.entities = rings;
      }
    }, tickMs);

    return () => window.clearInterval(id);
  }, [phase, gameId, rhythmStage, settings.soundEffectsEnabled]);

  const startGame = useCallback(() => {
    completionGuardRef.current = false;
    startedAtRef.current = new Date().toISOString();
    setScore(0);
    setLives(3);
    setCombo(0);
    setMaxCombo(0);
    setTimeRemaining(game.durationSeconds);
    setActiveSeconds(0);
    setCorrectChars(0);
    setTotalTypedChars(0);
    setTypedInput('');
    setNitroCharge(0);
    setNitroActivations(0);
    setDistanceMeters(0);
    setItemsCollected(0);
    setClearedCount(0);
    setMissedCount(0);
    setRhythmPerfect(0);
    setRhythmGood(0);
    setRhythmMiss(0);
    setStatusMessage('');
    initWorldEntities();
    setPhase('playing');
    window.setTimeout(() => inputRef.current?.focus(), 20);
  }, [game.durationSeconds, initWorldEntities]);

  const togglePause = useCallback(() => {
    setPhase((prev) => {
      if (prev === 'playing') {
        liveStateRef.current.paused = true;
        return 'paused';
      }
      if (prev === 'paused') {
        liveStateRef.current.paused = false;
        window.setTimeout(() => inputRef.current?.focus(), 20);
        return 'playing';
      }
      return prev;
    });
  }, []);

  const requestExitToGames = useCallback(() => {
    if (phase === 'playing' || phase === 'paused') {
      if (phase === 'playing') {
        liveStateRef.current.paused = true;
        setPhase('paused');
      }
      setConfirmExitOpen(true);
      return;
    }
    navigate('/games');
  }, [navigate, phase]);

  // Global keyboard shortcuts (Title Enter/Space start, Playing Esc pause, Subway Runner arrows)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        startGame();
        return;
      }
      if (e.key === 'Escape' && confirmExitOpen) {
        e.preventDefault();
        setConfirmExitOpen(false);
        return;
      }
      if (e.key === 'Escape' && (phase === 'playing' || phase === 'paused')) {
        e.preventDefault();
        togglePause();
        return;
      }
      if (phase === 'playing' && gameId === 'subway-runner') {
        if (e.key === 'ArrowLeft') {
          liveStateRef.current.playerLane = Math.max(-1, liveStateRef.current.playerLane - 1);
        } else if (e.key === 'ArrowRight') {
          liveStateRef.current.playerLane = Math.min(1, liveStateRef.current.playerLane + 1);
        } else if (e.key === 'ArrowUp') {
          liveStateRef.current.playerAction = 'jump';
          liveStateRef.current.actionTimer = 0.7;
        } else if (e.key === 'ArrowDown') {
          liveStateRef.current.playerAction = 'slide';
          liveStateRef.current.actionTimer = 0.7;
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, gameId, startGame, togglePause, confirmExitOpen]);

  const executeSubwayAction = (cmd: 'LEFT' | 'RIGHT' | 'JUMP' | 'SLIDE' | 'BOOST') => {
    const st = liveStateRef.current;
    if (cmd === 'LEFT') st.playerLane = Math.max(-1, st.playerLane - 1);
    if (cmd === 'RIGHT') st.playerLane = Math.min(1, st.playerLane + 1);
    if (cmd === 'JUMP') {
      st.playerAction = 'jump';
      st.actionTimer = 0.75;
    }
    if (cmd === 'SLIDE') {
      st.playerAction = 'slide';
      st.actionTimer = 0.75;
    }
    if (cmd === 'BOOST') {
      st.speedMultiplier = 1.6;
      setScore((s) => s + 90);
    }
    setClearedCount((c) => c + 1);
    const cmds: Array<'LEFT' | 'RIGHT' | 'JUMP' | 'SLIDE' | 'BOOST'> = [
      'LEFT',
      'RIGHT',
      'JUMP',
      'SLIDE',
      'BOOST',
    ];
    setCurrentPrompt(cmds[Math.floor(Math.random() * cmds.length)]);
    soundService.playSuccess(settings.soundEffectsEnabled);
  };

  const activateNitro = () => {
    if (nitroCharge < 100) return;
    liveStateRef.current.nitroActive = true;
    setNitroActivations((n) => n + 1);
    setScore((s) => s + 150);
    setStatusMessage('Nitro Boost Engaged!');
    soundService.playSuccess(settings.soundEffectsEnabled);
  };

  const handleTypingChange = (value: string) => {
    if (phase !== 'playing') return;
    const clean = value.trimStart();
    const lower = clean.toLowerCase();
    const st = liveStateRef.current;

    if (gameId === 'space-shooter') {
      const typedDelta = Math.max(0, clean.length - typedInput.length);
      if (typedDelta > 0) setTotalTypedChars((total) => total + typedDelta);
      setTypedInput(clean);

      const enemies = st.entities.filter((entity) => entity.kind === 'enemy' && entity.word);
      if (!clean) {
        const nearest = enemies.reduce<LiveGameState['entities'][number] | null>(
          (best, entity) => (!best || entity.z > best.z ? entity : best),
          null
        );
        st.entities.forEach((entity) => {
          if (entity.kind === 'enemy') entity.locked = entity.id === nearest?.id;
        });
        setStatusMessage(nearest ? `Target acquired: ${nearest.word}` : 'Scanning for targets...');
        return;
      }

      const prefixTarget = enemies
        .filter((entity) => entity.word.toLowerCase().startsWith(lower))
        .sort((a, b) => b.z - a.z)[0];

      if (!prefixTarget) {
        setCombo(0);
        setStatusMessage('No matching target. Press Backspace to correct or switch targets.');
        soundService.playKey(settings.soundEffectsEnabled, false);
        return;
      }

      st.entities.forEach((entity) => {
        if (entity.kind === 'enemy') entity.locked = entity.id === prefixTarget.id;
      });
      if (typedDelta > 0) {
        setCorrectChars((correct) => correct + typedDelta);
        st.shotToken = (st.shotToken ?? 0) + typedDelta;
        st.shotTargetId = prefixTarget.id;
        soundService.playKey(settings.soundEffectsEnabled, true);
      }

      if (prefixTarget.word.toLowerCase() === lower) {
        st.entities = st.entities.filter((entity) => entity.id !== prefixTarget.id);
        st.progressSteps += 1;
        setClearedCount((count) => count + 1);
        setCombo((current) => {
          const next = current + 1;
          setMaxCombo((max) => Math.max(max, next));
          setScore((scoreNow) => scoreNow + prefixTarget.word.length * 18 + next * 15);
          return next;
        });
        setTypedInput('');
        const nextTarget = st.entities
          .filter((entity) => entity.kind === 'enemy')
          .sort((a, b) => b.z - a.z)[0];
        st.entities.forEach((entity) => {
          if (entity.kind === 'enemy') entity.locked = entity.id === nextTarget?.id;
        });
        setStatusMessage(`DIRECT HIT! ${prefixTarget.word} destroyed`);
        soundService.playSuccess(settings.soundEffectsEnabled);
      } else {
        setStatusMessage(`LOCKED: ${lower.length}/${prefixTarget.word.length} · ${prefixTarget.word}`);
      }
      return;
    }

    setTypedInput(clean);
    if (clean.length > 0) {
      setTotalTypedChars((total) => total + 1);
    }

    if (gameId === 'falling-words') {
      const matched = st.entities.find(
        (entity) => entity.word && entity.word.toLowerCase() === lower
      );
      if (matched) {
        st.entities = st.entities.filter((entity) => entity.id !== matched.id);
        setCorrectChars((correct) => correct + matched.word.length);
        setClearedCount((count) => count + 1);
        setCombo((current) => {
          const next = current + 1;
          setMaxCombo((max) => Math.max(max, next));
          setScore((scoreNow) => scoreNow + matched.word.length * 15 + next * 10);
          return next;
        });
        setTypedInput('');
        setStatusMessage(`Cleared "${matched.word}"!`);
        soundService.playSuccess(settings.soundEffectsEnabled);
        return;
      }
      const prefixTarget = st.entities.find(
        (entity) => entity.word && entity.word.toLowerCase().startsWith(lower)
      );
      if (prefixTarget) {
        soundService.playKey(settings.soundEffectsEnabled, true);
      } else if (clean.length > 0) {
        soundService.playKey(settings.soundEffectsEnabled, false);
      }
      return;
    }

    if (gameId === 'subway-runner') {
      const upper = clean.toUpperCase();
      if (
        upper === 'LEFT' ||
        upper === 'RIGHT' ||
        upper === 'JUMP' ||
        upper === 'SLIDE' ||
        upper === 'BOOST'
      ) {
        setCorrectChars((c) => c + upper.length);
        setScore((s) => s + 60);
        executeSubwayAction(upper);
        setTypedInput('');
      }
      return;
    }

    // Prompt-driven games: car-racing, adventure, rhythm, sixty-second
    if (lower === currentPrompt.toLowerCase()) {
      setCorrectChars((c) => c + currentPrompt.length);
      setClearedCount((c) => c + 1);

      if (gameId === 'rhythm') {
        const ring = liveStateRef.current.entities[0];
        const distFromStrike = ring ? Math.abs(ring.z - 2) : 3;
        if (distFromStrike < 1.6) {
          setRhythmPerfect((p) => p + 1);
          setCombo((cb) => {
            const next = cb + 1;
            setMaxCombo((m) => Math.max(m, next));
            setScore((s) => s + 150 + next * 15);
            return next;
          });
          setStatusMessage('Perfect Beat!');
        } else if (distFromStrike < 4.5) {
          setRhythmGood((g) => g + 1);
          setCombo((cb) => {
            const next = cb + 1;
            setMaxCombo((m) => Math.max(m, next));
            setScore((s) => s + 90 + next * 10);
            return next;
          });
          setStatusMessage('Good Timing!');
        } else {
          setRhythmMiss((m) => m + 1);
          setCombo(0);
          setScore((s) => s + 30);
          setStatusMessage('Off-beat — watch the ring!');
        }
      } else {
        setCombo((cb) => {
          const next = cb + 1;
          setMaxCombo((m) => Math.max(m, next));
          setScore((s) => s + currentPrompt.length * 12 + next * 10);
          return next;
        });
      }

      if (gameId === 'car-racing') {
        liveStateRef.current.speedMultiplier = Math.min(2.4, liveStateRef.current.speedMultiplier + 0.15);
        liveStateRef.current.burstToken = (liveStateRef.current.burstToken ?? 0) + 1;
        setNitroCharge((n) => Math.min(100, n + 25));
      } else if (gameId === 'adventure') {
        setItemsCollected((i) => i + 1);
        setStatusMessage('Rune Gate Unlocked! Relic collected.');
        liveStateRef.current.entities = [
          { id: `adv-g-${Date.now()}`, word: '', x: 0, y: 0, z: -12, kind: 'gate' },
          { id: `adv-c-${Date.now()}`, word: '', x: 0, y: 1.1, z: -12, kind: 'coin' },
        ];
      } else if (gameId === 'rhythm' || gameId === 'sixty-second') {
        liveStateRef.current.pulsePower = Math.min(2, liveStateRef.current.pulsePower + 0.35);
        liveStateRef.current.burstToken = (liveStateRef.current.burstToken ?? 0) + 1;
      }

      soundService.playSuccess(settings.soundEffectsEnabled);
      setTypedInput('');
      const bank =
        clearedCount > 6 ? GAME_WORD_BANKS.hard : clearedCount > 2 ? GAME_WORD_BANKS.medium : GAME_WORD_BANKS.easy;
      setCurrentPrompt(pickWord(bank));
    } else if (currentPrompt.toLowerCase().startsWith(lower)) {
      soundService.playKey(settings.soundEffectsEnabled, true);
    } else if (clean.length > 0) {
      soundService.playKey(settings.soundEffectsEnabled, false);
    }
  };

  const liveWpm =
    activeSeconds > 0 && correctChars > 0
      ? Math.round(correctChars / 5 / (activeSeconds / 60))
      : 0;
  const liveAccuracy =
    totalTypedChars > 0 ? Math.min(100, Math.round((correctChars / totalTypedChars) * 100)) : 100;

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#0B1228] text-white select-none">
      {/* 3D WebGL Viewport */}
      {webglError ? (
        <div className="h-full w-full flex items-center justify-center p-6">
          <div className="max-w-md rounded-2xl bg-[#172344] border border-[#3B4569] p-6 text-center space-y-4">
            <ShieldAlert className="w-10 h-10 text-[#FFB547] mx-auto" />
            <h1 className="text-xl font-bold">3D View Unavailable</h1>
            <p className="text-sm text-[#A4AAC7]">{webglError}</p>
            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setWebglError(null);
                  setRetryToken((t) => t + 1);
                }}
                className="px-4 py-2 rounded-xl bg-[#3157D5] text-sm font-semibold"
              >
                Retry 3D View
              </button>
              <Link
                to="/games"
                className="px-4 py-2 rounded-xl border border-[#3B4569] text-sm font-semibold"
              >
                Back to Games
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <ThreeGameCanvas
          gameId={gameId}
          quality={settings.graphicsQuality}
          reducedMotion={settings.reducedMotion}
          cameraPreset={cameraPreset}
          stateRef={liveStateRef}
          onLabelsUpdate={setLabels}
          onWebglError={setWebglError}
          typedInput={typedInput}
          retryToken={retryToken}
        />
      )}

      {/* Projected 3D Target Word Labels for Falling Words & Space Shooter */}
      {phase === 'playing' &&
        (gameId === 'falling-words' || gameId === 'space-shooter') &&
        labels.map((lbl) => (
          <button
            key={lbl.id}
            type="button"
            onClick={() => {
              if (gameId === 'space-shooter') {
                setTypedInput('');
                liveStateRef.current.entities.forEach((entity) => {
                  if (entity.kind === 'enemy') entity.locked = entity.id === lbl.id;
                });
                setStatusMessage(`Target acquired: ${lbl.word}`);
                inputRef.current?.focus();
                return;
              }
              setTypedInput(lbl.word);
              handleTypingChange(lbl.word);
            }}
            style={{
              left: `${Math.min(88, Math.max(12, (lbl.x / (window.innerWidth || 1280)) * 100))}%`,
              top: `${Math.min(70, Math.max(16, (lbl.y / (window.innerHeight || 800)) * 100))}%`,
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-1 rounded-lg font-mono-num text-sm font-bold border shadow-md transition-transform ${
              lbl.locked
                ? 'bg-[#172344] border-[#26C6DA] text-white scale-105'
                : 'bg-[#0B1228]/90 border-[#3B4569] text-[#DCE4FF]'
            }`}
          >
            <span className="text-[#35C99A]">{lbl.word.slice(0, lbl.progressChars)}</span>
            <span>{lbl.word.slice(lbl.progressChars)}</span>
          </button>
        ))}

      {/* Top HUD Bar */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-20 p-3 sm:p-5 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-3">
        <div className="flex items-center justify-between gap-2 w-full sm:w-auto">
          <div className="pointer-events-auto flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={requestExitToGames}
              aria-label="Back to Games Hub"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#172344]/95 border border-[#3B4569] text-xs font-semibold hover:bg-[#242F51] shrink-0"
            >
              <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
              <span className="hidden sm:inline">Games</span>
            </button>
            <div className="px-3 py-2 rounded-xl bg-[#172344]/95 border border-[#3B4569] truncate">
              <p className="text-xs font-bold text-white truncate">{game.title}</p>
            </div>
          </div>

          <div className="pointer-events-auto flex sm:hidden items-center gap-1.5 shrink-0">
            <button
              type="button"
              aria-label={settings.soundEffectsEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              onClick={() => updateSettings({ soundEffectsEnabled: !settings.soundEffectsEnabled })}
              className="p-2 rounded-xl bg-[#172344]/95 border border-[#3B4569]"
            >
              {settings.soundEffectsEnabled ? (
                <Volume2 className="w-4 h-4 text-[#26C6DA]" />
              ) : (
                <VolumeX className="w-4 h-4 text-[#A4AAC7]" />
              )}
            </button>
            {phase === 'playing' && (
              <button
                type="button"
                aria-label="Pause game"
                onClick={togglePause}
                className="p-2 rounded-xl bg-[#3157D5] text-white"
              >
                <Pause className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Live Metrics Cluster */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 overflow-x-auto">
          <div className="px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-[#172344]/95 border border-[#3B4569] text-center shrink-0">
            <p className="text-[10px] uppercase tracking-wider text-[#A4AAC7]">Time</p>
            <p className="text-sm sm:text-base font-bold font-mono-num text-[#FFB547]">
              {Math.ceil(timeRemaining)}s
            </p>
          </div>
          <div className="px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-[#172344]/95 border border-[#3B4569] text-center shrink-0">
            <p className="text-[10px] uppercase tracking-wider text-[#A4AAC7]">Score</p>
            <p data-testid="game-score" className="text-sm sm:text-base font-bold font-mono-num text-white">
              {score}
            </p>
          </div>
          <div className="px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-[#172344]/95 border border-[#3B4569] text-center shrink-0">
            <p className="text-[10px] uppercase tracking-wider text-[#A4AAC7]">WPM</p>
            <p className="text-sm sm:text-base font-bold font-mono-num text-[#26C6DA]">{liveWpm}</p>
          </div>
          <div className="hidden sm:block px-3 py-1.5 rounded-xl bg-[#172344]/95 border border-[#3B4569] text-center shrink-0">
            <p className="text-[10px] uppercase tracking-wider text-[#A4AAC7]">Acc</p>
            <p className="text-base font-bold font-mono-num text-[#35C99A]">{liveAccuracy}%</p>
          </div>
          {(gameId === 'subway-runner' || gameId === 'falling-words' || gameId === 'space-shooter') && (
            <div className="px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-[#172344]/95 border border-[#3B4569] flex items-center gap-1 shrink-0">
              {[0, 1, 2].map((i) => (
                <Heart
                  key={i}
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${i < lives ? 'text-[#E45B68] fill-[#E45B68]' : 'text-[#3B4569]'}`}
                />
              ))}
            </div>
          )}

          {/* Desktop Utility Controls */}
          <button
            type="button"
            aria-label={settings.soundEffectsEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            onClick={() => updateSettings({ soundEffectsEnabled: !settings.soundEffectsEnabled })}
            className="hidden sm:inline-flex p-2.5 rounded-xl bg-[#172344]/95 border border-[#3B4569] hover:bg-[#242F51]"
          >
            {settings.soundEffectsEnabled ? (
              <Volume2 className="w-4 h-4 text-[#26C6DA]" />
            ) : (
              <VolumeX className="w-4 h-4 text-[#A4AAC7]" />
            )}
          </button>

          <button
            type="button"
            aria-label="Cycle 3D camera view"
            onClick={() => {
              const views: CameraPreset[] = ['chase', 'wide', 'cockpit'];
              setCameraPreset((prev) => views[(views.indexOf(prev) + 1) % views.length]);
            }}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#172344]/95 border border-[#3B4569] hover:bg-[#242F51] text-xs font-semibold capitalize"
          >
            <Camera className="w-3.5 h-3.5 text-[#26C6DA]" />
            <span>3D {cameraPreset}</span>
          </button>

          <button
            type="button"
            aria-label="Cycle graphics quality"
            onClick={() => {
              const order: GraphicsQuality[] = ['low', 'medium', 'high'];
              const next = order[(order.indexOf(settings.graphicsQuality) + 1) % order.length];
              updateSettings({ graphicsQuality: next });
            }}
            className="hidden sm:inline-flex px-3 py-2 rounded-xl bg-[#172344]/95 border border-[#3B4569] text-xs font-semibold capitalize"
          >
            {settings.graphicsQuality}
          </button>

          {phase === 'playing' && (
            <button
              type="button"
              aria-label="Pause game"
              onClick={togglePause}
              className="hidden sm:inline-flex p-2.5 rounded-xl bg-[#3157D5] hover:bg-[#2646b3] text-white"
            >
              <Pause className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Bottom Interactive Prompt & Touch Controls */}
      {phase === 'playing' && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 p-3 sm:p-6 flex flex-col items-center gap-3">
          {statusMessage && (
            <p className="px-3 py-1 rounded-lg bg-[#172344] border border-[#3B4569] text-xs font-semibold text-[#26C6DA]">
              {statusMessage}
            </p>
          )}

          {/* Game-specific action bars */}
          {gameId === 'car-racing' && (
            <div className="pointer-events-auto flex items-center gap-3 bg-[#172344]/95 border border-[#3B4569] rounded-xl px-4 py-2 text-xs">
              <span className="font-mono-num">Distance: {Math.round(distanceMeters)}m</span>
              <div className="w-24 h-2 rounded-full bg-[#0B1228] overflow-hidden">
                <div className="h-full bg-[#FFB547]" style={{ width: `${nitroCharge}%` }} />
              </div>
              <button
                type="button"
                disabled={nitroCharge < 100}
                onClick={activateNitro}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#FFB547] text-[#291800] font-bold disabled:opacity-40"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Nitro</span>
              </button>
            </div>
          )}

          {gameId === 'subway-runner' && (
            <div className="pointer-events-auto flex flex-wrap justify-center gap-2">
              {(['LEFT', 'JUMP', 'SLIDE', 'RIGHT', 'BOOST'] as const).map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => executeSubwayAction(cmd)}
                  className="px-3.5 py-2 rounded-xl bg-[#172344]/95 border border-[#26C6DA] text-xs font-mono-num font-bold hover:bg-[#3157D5]"
                >
                  {cmd}
                </button>
              ))}
            </div>
          )}

          {/* Typing Console */}
          <div className="pointer-events-auto w-full max-w-xl rounded-2xl bg-[#172344]/95 border border-[#3B4569] p-4 shadow-2xl space-y-2.5">
            {gameId === 'space-shooter' && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#26C6DA]">Type to defend the galaxy</p>
                  <p className="text-xs text-[#A4AAC7]">Every correct letter fires a laser · Finish the word to destroy the ship</p>
                </div>
                <span className="rounded-lg border border-[#26C6DA]/40 bg-[#0B1228] px-3 py-1.5 text-xs font-bold text-[#FFB547]">
                  WAVE {Math.floor(clearedCount / 5) + 1}
                </span>
              </div>
            )}
            {gameId !== 'falling-words' && gameId !== 'space-shooter' && (
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-[#A4AAC7]">
                  {gameId === 'adventure'
                    ? 'Unlock Gate Phrase:'
                    : gameId === 'rhythm'
                      ? 'Beat Word:'
                      : gameId === 'subway-runner'
                        ? 'Command Prompt:'
                        : 'Type Target:'}
                </p>
                <p
                  data-testid="game-current-prompt"
                  className="text-xl sm:text-2xl font-bold font-mono-num tracking-wide text-[#26C6DA]"
                >
                  {currentPrompt}
                </p>
                <span className="text-xs font-mono-num text-[#FFB547] inline-flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5" />
                  <span>{combo}x</span>
                </span>
              </div>
            )}

            <label htmlFor="game-typing-input" className="sr-only">
              Type game word
            </label>
            <input
              id="game-typing-input"
              ref={inputRef}
              type="text"
              value={typedInput}
              onChange={(e) => handleTypingChange(e.target.value)}
              placeholder={
                gameId === 'space-shooter'
                  ? 'Type an enemy word letter by letter to fire...'
                  : gameId === 'falling-words'
                    ? 'Type any target word above...'
                  : `Type "${currentPrompt}"...`
              }
              autoFocus
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              className="w-full rounded-xl bg-[#0B1228] border-2 border-[#3157D5] focus:border-[#26C6DA] px-4 py-2.5 text-base font-mono-num text-white outline-none"
            />
          </div>
        </div>
      )}

      {/* Ready / Title Overlay */}
      {phase === 'title' && (
        <div className="fixed inset-0 z-30 bg-[#0B1228]/50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#172344]/95 border border-[#3B4569] p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#26C6DA]">
                {game.skillFocus} · {game.difficulty} · {game.durationSeconds}s
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">{game.title}</h1>
              <p className="text-sm text-[#A4AAC7] leading-relaxed">{game.description}</p>
            </div>

            <div className="rounded-xl bg-[#0B1228] border border-[#2A375E] p-4 space-y-2 text-xs text-[#DCE4FF]">
              <p>
                <strong className="text-white">Desktop:</strong> {game.controlsDesktop}
              </p>
              <p>
                <strong className="text-white">Mobile:</strong> {game.controlsMobile}
              </p>
            </div>

            {gameId === 'rhythm' && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#A4AAC7]">Stage Tempo Track</p>
                <div className="grid grid-cols-3 gap-2">
                  {(['Pulse', 'Focus', 'Momentum'] as const).map((track) => (
                    <button
                      key={track}
                      type="button"
                      onClick={() => setRhythmStage(track)}
                      aria-pressed={rhythmStage === track}
                      className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-colors ${
                        rhythmStage === track
                          ? 'bg-[#3157D5] border-[#26C6DA] text-white'
                          : 'bg-[#0B1228] border-[#2A375E] text-[#A4AAC7]'
                      }`}
                    >
                      {track}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <Link
                to="/games"
                className="px-4 py-2.5 rounded-xl border border-[#3B4569] text-sm font-semibold hover:bg-[#242F51]"
              >
                Back to Games
              </Link>
              <button
                type="button"
                data-start="true"
                onClick={startGame}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#3157D5] hover:bg-[#2646b3] text-white text-sm font-semibold"
              >
                <Play className="w-4 h-4" />
                <span>Start Game</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pause Overlay */}
      {phase === 'paused' && (
        <div className="fixed inset-0 z-30 bg-[#0B1228]/85 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-[#172344] border border-[#3B4569] p-6 text-center space-y-5">
            <div className="space-y-1">
              <h2 className="text-2xl font-bold">Game Paused</h2>
              <p className="text-xs text-[#A4AAC7]">Simulation and timer are frozen.</p>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={togglePause}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#3157D5] hover:bg-[#2646b3] text-white text-sm font-semibold"
              >
                <Play className="w-4 h-4" />
                <span>Resume</span>
              </button>
              <button
                type="button"
                onClick={startGame}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-[#3B4569] text-sm font-semibold hover:bg-[#242F51]"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restart</span>
              </button>
              <button
                type="button"
                onClick={requestExitToGames}
                className="w-full inline-flex items-center justify-center px-5 py-3 rounded-xl border border-[#3B4569] text-sm font-semibold hover:bg-[#242F51]"
              >
                Exit to Games
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmExitOpen}
        title="Leave active game?"
        description="Leaving now will end your current game run without saving results."
        confirmLabel="Leave Game"
        cancelLabel="Keep Playing"
        destructive
        onCancel={() => setConfirmExitOpen(false)}
        onConfirm={() => navigate('/games')}
      />
    </div>
  );
}
