import type { LessonDefinition } from '../types';

export const LESSONS: LessonDefinition[] = [
  {
    id: 'home-row-basics',
    title: 'Home Row Foundations',
    category: 'Home Row',
    level: 'Beginner',
    estimatedMinutes: 4,
    description: 'Build finger anchors on A S D F and J K L ; without looking down.',
    objective: 'Develop reliable home-row finger placement and steady alternating rhythm.',
    teaching: [
      { title: 'Sit comfortably', explanation: 'Sit upright, relax your shoulders, keep your elbows near your sides, and let your wrists stay straight. Keep both feet supported.', tip: 'Use short practice sessions. Stop and rest if your hands feel strained.' },
      { title: 'Find the home row', explanation: 'Place your left little, ring, middle, and index fingers on A, S, D, F. Place your right index, middle, ring, and little fingers on J, K, L, and semicolon. Your thumbs rest lightly near the space bar.', tip: 'Feel the small raised bumps on F and J. They help you return to the correct position without looking.' },
      { title: 'Use the correct fingers', explanation: 'Each finger has a home key. Move only the finger needed for a key, then return it to its home position. Keep your hands relaxed instead of stretching or lifting them.', tip: 'Accuracy comes before speed. Look at the screen, not your keyboard.' },
    ],
    focusKeys: ['A', 'S', 'D', 'F', 'J', 'K', 'L', ';'],
    steps: [
      {
        id: 'step-1',
        title: 'Left & Right Anchor Keys',
        prompt: 'asdf jkl; asdf jkl; fjdk slaj fjdk slaj',
        minAccuracy: 85,
        minWpm: 8,
      },
      {
        id: 'step-2',
        title: 'Simple Home Row Words',
        prompt: 'sad lad fall ask flask salad glass dads lads',
        minAccuracy: 88,
        minWpm: 10,
      },
    ],
  },
  {
    id: 'home-row-reach',
    title: 'Center Reach: G and H',
    category: 'Home Row',
    level: 'Beginner',
    estimatedMinutes: 4,
    description: 'Extend index fingers inward smoothly to hit G and H and snap back.',
    objective: 'Control index-finger reaches to G and H while keeping wrists neutral.',
    teaching: [
      { title: 'Reach to G with the left index finger', explanation: 'Keep your other left fingers resting on A, S, and D. Move the left index finger one key to the right from F to G, then return it to F.', tip: 'Do not slide your whole hand across the keyboard.' },
      { title: 'Reach to H with the right index finger', explanation: 'Keep your right middle, ring, and little fingers on K, L, and semicolon. Move your right index finger from J to H, then return to J.', tip: 'Practice F-G-F and J-H-J slowly before typing words.' },
    ],
    focusKeys: ['F', 'G', 'H', 'J'],
    steps: [
      {
        id: 'step-1',
        title: 'Index Finger Reaches',
        prompt: 'fgf jhj fgjh gfhj glad half flag dash hall',
        minAccuracy: 88,
        minWpm: 12,
      },
      {
        id: 'step-2',
        title: 'Home Row Phrases',
        prompt: 'ash had half a glass; glad lads dash past hall',
        minAccuracy: 90,
        minWpm: 14,
      },
    ],
  },
  {
    id: 'top-row-vowels',
    title: 'Top Row Vowels & Rhythm',
    category: 'Top Row',
    level: 'Beginner',
    estimatedMinutes: 5,
    description: 'Master E, I, U, O, and R transitions back to the home row.',
    objective: 'Connect top-row vowels cleanly with home-row consonants.',
    teaching: [
      { title: 'Reach upward, then return', explanation: 'The top row sits above the home row. Move the assigned finger upward to its key and bring it back to its home key. Keep your wrists relaxed and avoid looking down.', tip: 'For example, the left middle finger reaches from D to E; the right middle finger reaches from K to I.' },
      { title: 'Learn the finger zones', explanation: 'Left little finger covers Q and A; left ring finger W and S; left middle finger E and D; left index finger covers R, T, F, G. The right hand mirrors these zones across Y, U, I, O, P and the home row.', tip: 'Use the keyboard guide on screen to check which finger should move.' },
    ],
    focusKeys: ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    steps: [
      {
        id: 'step-1',
        title: 'Top Row Flow',
        prompt: 'qwer uiop tree fire quiet pour write route',
        minAccuracy: 88,
        minWpm: 14,
      },
      {
        id: 'step-2',
        title: 'Top & Home Combinations',
        prompt: 'read true story; write clear guide; your work grows',
        minAccuracy: 90,
        minWpm: 16,
      },
    ],
  },
  {
    id: 'bottom-row-precision',
    title: 'Bottom Row Control',
    category: 'Bottom Row',
    level: 'Beginner',
    estimatedMinutes: 5,
    description: 'Practice lower-row downward reaches for Z, X, C, V, B, N, and M.',
    objective: 'Keep palm posture steady while typing bottom-row letters accurately.',
    teaching: [
      { title: 'Reach down without dropping your wrists', explanation: 'The bottom row is below the home row. Move the assigned finger down to the key and return to its home position. Avoid bending your wrists sharply or moving your whole hand.', tip: 'The left index finger reaches V and B; the right index finger reaches N and M.' },
      { title: 'Build a steady pattern', explanation: 'Start with short groups such as F-V-F and J-N-J. Add other bottom-row letters only when each reach feels controlled.', tip: 'Slow, correct repetitions build reliable muscle memory faster than rushed mistakes.' },
    ],
    focusKeys: ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
    steps: [
      {
        id: 'step-1',
        title: 'Bottom Row Anchors',
        prompt: 'zxcv bnm calm move zone next combine mix',
        minAccuracy: 88,
        minWpm: 14,
      },
      {
        id: 'step-2',
        title: 'Full Alphabet Words',
        prompt: 'quick brown fox jumps calm over lazy maze',
        minAccuracy: 90,
        minWpm: 18,
      },
    ],
  },
  {
    id: 'shift-capitals',
    title: 'Shift Key & Capital Letters',
    category: 'Capital Letters',
    level: 'Intermediate',
    estimatedMinutes: 5,
    description: 'Use opposite-hand Shift timing for crisp capital letters without pausing.',
    objective: 'Coordinate left and right Shift keys smoothly for proper nouns and sentence starts.',
    teaching: [
      { title: 'Use the opposite Shift key', explanation: 'To type a capital with your left hand, hold the right Shift key. To type a capital with your right hand, hold the left Shift key. Press and release Shift while striking the letter.', tip: 'Keep the non-typing hand ready on the home row.' },
      { title: 'Capitalize sentences and names', explanation: 'Capitalize the first word of a sentence and proper names such as people, cities, and countries. Release Shift immediately after the capital letter.', tip: 'Avoid holding Caps Lock for ordinary sentence typing.' },
    ],
    focusKeys: ['Shift', 'A', 'G', 'T', 'M'],
    steps: [
      {
        id: 'step-1',
        title: 'Alternating Shift Drill',
        prompt: 'GlobalType Academy Tokyo Madrid Berlin Cairo Lima',
        minAccuracy: 90,
        minWpm: 18,
      },
      {
        id: 'step-2',
        title: 'Sentence Capitalization',
        prompt: 'Monday morning starts in London and ends in Kyoto.',
        minAccuracy: 92,
        minWpm: 20,
      },
    ],
  },
  {
    id: 'number-row-fluency',
    title: 'Number Row Fluency',
    category: 'Numbers',
    level: 'Intermediate',
    estimatedMinutes: 6,
    description: 'Reach top-row digits 0 through 9 confidently for dates, scores, and data.',
    objective: 'Type numeric sequences accurately without glancing down at the number row.',
    teaching: [
      { title: 'Reach to the number row', explanation: 'Keep your fingers near their home positions and reach upward to the number row with the assigned finger. Return to the home row after each reach.', tip: 'Learn short groups first, such as 123, 456, and 7890.' },
      { title: 'Use numbers in context', explanation: 'Practice dates, times, scores, and percentages so you learn to switch between letters, spaces, and digits without losing your place.', tip: 'Use Shift only when you need the symbol printed above a number.' },
    ],
    focusKeys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    steps: [
      {
        id: 'step-1',
        title: 'Sequential Digits',
        prompt: '123 456 7890 1024 2026 365 98 45 70',
        minAccuracy: 88,
        minWpm: 16,
      },
      {
        id: 'step-2',
        title: 'Mixed Words and Numbers',
        prompt: 'Lesson 4 takes 10 minutes with 95 percent accuracy.',
        minAccuracy: 90,
        minWpm: 20,
      },
    ],
  },
  {
    id: 'punctuation-symbols',
    title: 'Punctuation & Symbols',
    category: 'Punctuation',
    level: 'Intermediate',
    estimatedMinutes: 6,
    description: 'Build confidence with commas, periods, colons, quotes, and question marks.',
    objective: 'Integrate natural punctuation marks into full sentences without breaking rhythm.',
    teaching: [
      { title: 'Learn punctuation positions', explanation: 'Find comma, period, semicolon, apostrophe, quotation, and question-mark keys on your keyboard. Many shifted symbols require holding Shift with the matching key.', tip: 'Use the keyboard visualizer to confirm the key before practicing.' },
      { title: 'Keep sentence spacing natural', explanation: 'Usually type one space after a comma or period before the next word. Do not add spaces before punctuation marks.', tip: 'Read the sentence as you type so punctuation follows the meaning.' },
    ],
    focusKeys: [',', '.', ';', ':', '?', '!', '"'],
    steps: [
      {
        id: 'step-1',
        title: 'Balanced Marks',
        prompt: 'Ready? Yes! Wait: check, verify, and save "notes" cleanly.',
        minAccuracy: 90,
        minWpm: 20,
      },
    ],
  },
  {
    id: 'common-words-flow',
    title: 'High-Frequency Words',
    category: 'Common Words',
    level: 'Intermediate',
    estimatedMinutes: 5,
    description: 'Accelerate recognition of everyday English words as whole finger patterns.',
    objective: 'Read ahead one word while typing common combinations effortlessly.',
    teaching: [
      { title: 'Recognize word shapes', explanation: 'Practice frequent words as complete patterns rather than stopping to think about each letter. Keep your eyes slightly ahead of the word you are typing.', tip: 'Start with short words such as the, and, you, that, this, and with.' },
      { title: 'Build smooth transitions', explanation: 'Connect common pairs such as in the, for the, and with you. Aim for even rhythm instead of sudden bursts of speed.', tip: 'If accuracy drops, slow down until the pattern feels controlled.' },
    ],
    focusKeys: ['T', 'H', 'E', 'A', 'N', 'D', 'I', 'O'],
    steps: [
      {
        id: 'step-1',
        title: 'Everyday Connectors',
        prompt: 'the and with that from this have they would about there could',
        minAccuracy: 92,
        minWpm: 26,
      },
      {
        id: 'step-2',
        title: 'Natural Word Cadence',
        prompt: 'every small step makes learning easier when you focus today',
        minAccuracy: 93,
        minWpm: 28,
      },
    ],
  },
  {
    id: 'sentence-endurance',
    title: 'Full Sentence Endurance',
    category: 'Sentences',
    level: 'Advanced',
    estimatedMinutes: 7,
    description: 'Sustain high speed and 95%+ accuracy across multi-clause sentences.',
    objective: 'Maintain even pacing, punctuation precision, and calm recovery from errors.',
    teaching: [
      { title: 'Read a phrase ahead', explanation: 'Scan a few words ahead while your fingers type the current phrase. This helps your brain prepare upcoming letters and punctuation.', tip: 'Keep your eyes on the text, not on your hands.' },
      { title: 'Recover without rushing', explanation: 'When you make an error, correct it calmly and resume the sentence at a steady pace. Accuracy and consistent rhythm matter more than a short speed burst.', tip: 'Use the progress and accuracy results to choose a realistic next target.' },
    ],
    focusKeys: ['Space', 'Shift', ',', '.'],
    steps: [
      {
        id: 'step-1',
        title: 'Editorial Passages',
        prompt:
          'Accurate typing lets ideas flow directly onto the screen while keeping your posture relaxed and focused.',
        minAccuracy: 94,
        minWpm: 32,
      },
      {
        id: 'step-2',
        title: 'Precision Under Pace',
        prompt:
          'Consistent short sessions build lasting fluency across technical writing, study notes, and creative drafts.',
        minAccuracy: 95,
        minWpm: 35,
      },
    ],
  },
];

export function getLessonById(lessonId: string | undefined): LessonDefinition | undefined {
  return LESSONS.find((l) => l.id === lessonId);
}
