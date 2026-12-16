import type { GameDefinition, GameId } from '../types';

export const GAMES: GameDefinition[] = [
  {
    id: 'car-racing',
    route: '/games/car-racing',
    title: 'Typing Car Racing',
    description: 'Type target words cleanly to accelerate past your rival and charge Nitro boosts on a 3D track.',
    skillFocus: 'Speed',
    difficulty: 'All Levels',
    artwork: 'car-racing',
    controlsDesktop: 'Type shown words · Press Enter or Nitro button when charged · Esc to pause',
    controlsMobile: 'Tap input bar to type words · Tap Activate Nitro when ready',
    durationSeconds: 120,
  },
  {
    id: 'subway-runner',
    route: '/games/subway-runner',
    title: 'Typing Subway Runner',
    description: 'Type LEFT, RIGHT, JUMP, SLIDE, or BOOST before upcoming barriers on an original 3D three-lane course.',
    skillFocus: 'Reflexes',
    difficulty: 'Intermediate',
    artwork: 'subway-runner',
    controlsDesktop: 'Type LEFT / RIGHT / JUMP / SLIDE / BOOST · Arrow keys also supported',
    controlsMobile: 'Tap Left, Right, Jump, Slide, or Boost action buttons or type commands',
    durationSeconds: 90,
  },
  {
    id: 'falling-words',
    route: '/games/falling-words',
    title: 'Falling Words',
    description: 'Clear descending 3D energy orbs by typing their words before they cross the safety boundary.',
    skillFocus: 'Accuracy',
    difficulty: 'Beginner',
    artwork: 'falling-words',
    controlsDesktop: 'Type any displayed falling word to lock and clear it',
    controlsMobile: 'Tap a falling word or type into the prompt bar to clear it',
    durationSeconds: 90,
  },
  {
    id: 'space-shooter',
    route: '/games/space-shooter',
    title: 'Typing Space Shooter',
    description: 'A fast arcade space-typing shooter: lock onto incoming enemy ships, fire a laser with every correct letter, and destroy each ship by completing its word. Enemy waves get faster and more crowded as your score grows.',
    skillFocus: 'Accuracy',
    difficulty: 'Intermediate',
    artwork: 'space-shooter',
    controlsDesktop: 'Type an enemy word one letter at a time · Each correct letter fires a laser · Complete the word to destroy the ship · Esc to pause',
    controlsMobile: 'Tap an enemy ship to lock it, then type its word in the console · Complete the word to destroy it',
    durationSeconds: 120,
  },
  {
    id: 'adventure',
    route: '/games/adventure',
    title: 'Typing Adventure',
    description: 'Guide an explorer across ancient 3D rune gates by typing obstacle phrases and collecting relics.',
    skillFocus: 'Challenge',
    difficulty: 'All Levels',
    artwork: 'adventure',
    controlsDesktop: 'Type the gate phrase to unlock each bridge and collect artifacts',
    controlsMobile: 'Type the active objective phrase in the bottom console',
    durationSeconds: 100,
  },
  {
    id: 'rhythm',
    route: '/games/rhythm',
    title: 'Typing Rhythm',
    description: 'Complete incoming word prompts right as the 3D beat ring aligns with the strike zone.',
    skillFocus: 'Reflexes',
    difficulty: 'Intermediate',
    artwork: 'rhythm',
    controlsDesktop: 'Finish typing each word when the beat ring enters the target zone',
    controlsMobile: 'Type the highlighted word in sync with the visual beat ring',
    durationSeconds: 75,
  },
  {
    id: 'sixty-second',
    route: '/games/60-second',
    title: '60-Second Typing Challenge',
    description: 'Sprint through a continuous stream of prompts for exactly 60 active seconds.',
    skillFocus: 'Speed',
    difficulty: 'All Levels',
    artwork: 'sixty-second',
    controlsDesktop: 'Type each prompt continuously for 60 active seconds',
    controlsMobile: 'Keep typing words in the prompt field until the timer ends',
    durationSeconds: 60,
  },
];

export const GAME_WORD_BANKS: Record<'easy' | 'medium' | 'hard', string[]> = {
  easy: [
    'spark', 'glide', 'mint', 'pulse', 'trail', 'speed', 'focus', 'bright', 'dash', 'track',
    'clear', 'boost', 'star', 'lane', 'jump', 'wave', 'core', 'swift', 'path', 'goal',
  ],
  medium: [
    'velocity', 'horizon', 'navigator', 'precision', 'cadence', 'landmark', 'momentum',
    'reactor', 'beacon', 'circuit', 'gravity', 'compass', 'kinetic', 'shield', 'altitude',
  ],
  hard: [
    'constellation', 'equilibrium', 'trajectory', 'synchrony', 'acceleration', 'chronometer',
    'aerodynamic', 'telemetry', 'wavelength', 'resilience',
  ],
};

export function getGameById(gameId: string | undefined): GameDefinition | undefined {
  return GAMES.find((g) => g.id === (gameId as GameId));
}
