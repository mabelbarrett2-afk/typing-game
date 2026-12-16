import type { KeyboardLayout, LanguageCode } from '../types';

type FingerId =
  | 'left-little'
  | 'left-ring'
  | 'left-middle'
  | 'left-index'
  | 'right-index'
  | 'right-middle'
  | 'right-ring'
  | 'right-little'
  | 'left-thumb'
  | 'right-thumb';

interface KeyDefinition {
  code: string;
  label: string;
  width?: 'wide' | 'wider' | 'space';
}

const KEY_ROWS: KeyDefinition[][] = [
  [
    { code: 'Backquote', label: '`' }, { code: 'Digit1', label: '1' }, { code: 'Digit2', label: '2' },
    { code: 'Digit3', label: '3' }, { code: 'Digit4', label: '4' },
    { code: 'Digit5', label: '5' }, { code: 'Digit6', label: '6' },
    { code: 'Digit7', label: '7' }, { code: 'Digit8', label: '8' },
    { code: 'Digit9', label: '9' }, { code: 'Digit0', label: '0' },
    { code: 'Minus', label: '-' }, { code: 'Equal', label: '=' },
    { code: 'Backspace', label: 'Backspace', width: 'wider' },
  ],
  [
    { code: 'Tab', label: 'Tab', width: 'wide' },
    ...'QWERTYUIOP'.split('').map((label) => ({ code: `Key${label}`, label })),
    { code: 'BracketLeft', label: '[' }, { code: 'BracketRight', label: ']' },
    { code: 'Backslash', label: '\\' },
  ],
  [
    { code: 'CapsLock', label: 'Caps', width: 'wider' },
    ...'ASDFGHJKL'.split('').map((label) => ({ code: `Key${label}`, label })),
    { code: 'Semicolon', label: ';' }, { code: 'Quote', label: "'" },
    { code: 'Enter', label: 'Enter', width: 'wider' },
  ],
  [
    { code: 'ShiftLeft', label: 'Shift', width: 'wider' },
    ...'ZXCVBNM'.split('').map((label) => ({ code: `Key${label}`, label })),
    { code: 'Comma', label: ',' }, { code: 'Period', label: '.' },
    { code: 'Slash', label: '/' },
    { code: 'ShiftRight', label: 'Shift', width: 'wider' },
  ],
  [
    { code: 'ControlLeft', label: 'Ctrl', width: 'wide' },
    { code: 'MetaLeft', label: 'Win', width: 'wide' },
    { code: 'AltLeft', label: 'Alt', width: 'wide' },
    { code: 'Space', label: 'Space', width: 'space' },
    { code: 'AltRight', label: 'Alt', width: 'wide' },
    { code: 'MetaRight', label: 'Win', width: 'wide' },
    { code: 'ContextMenu', label: 'Menu', width: 'wide' },
    { code: 'ControlRight', label: 'Ctrl', width: 'wide' },
  ],
];

const URDU_BASE: Record<string, string> = {
  Digit1: '۱', Digit2: '۲', Digit3: '۳', Digit4: '۴', Digit5: '۵',
  Digit6: '۶', Digit7: '<', Digit8: '^', Digit9: '۹', Digit0: '۰',
  KeyQ: 'ق', KeyW: 'و', KeyE: 'ع', KeyR: 'ر', KeyT: 'ت',
  KeyY: 'ے', KeyU: 'ء', KeyI: 'ی', KeyO: 'ہ', KeyP: 'پ',
  KeyA: 'ا', KeyS: 'س', KeyD: 'د', KeyF: 'ف', KeyG: 'گ',
  KeyH: 'ح', KeyJ: 'ج', KeyK: 'ک', KeyL: 'ل', Semicolon: '؛',
  KeyZ: 'ز', KeyX: 'ش', KeyC: 'چ', KeyV: 'ط', KeyB: 'ب',
  KeyN: 'ن', KeyM: 'م', Comma: '،', Period: '۔', Slash: '/',
};

const URDU_SHIFT: Record<string, string> = {
  Backquote: 'و',
  KeyQ: '\u0652', KeyW: '\u0651', KeyE: '\u0670',
  KeyR: 'ڑ', KeyT: 'ٹ', KeyY: '\u064e', KeyU: 'ئ',
  KeyI: '\u0650', KeyO: '\u06c3', KeyP: '\u064f',
  KeyA: 'آ', KeyS: 'ص', KeyD: 'ڈ', KeyG: 'غ',
  KeyH: 'ھ', KeyJ: 'ض', KeyK: 'خ', KeyL: '@',
  Semicolon: ':', Quote: '"',
  KeyZ: 'ذ', KeyX: 'ژ', KeyC: 'ث', KeyV: 'ظ',
  KeyN: '\u068a', KeyM: '\u0658',
  Comma: '\u066b', Period: '.', Slash: '؟',
};

const AZERTY_LABELS: Record<string, string> = {
  KeyQ: 'A', KeyW: 'Z', KeyA: 'Q', Semicolon: 'M',
  KeyZ: 'W', KeyM: ',', Comma: ';', Period: ':',
};

const QWERTZ_LABELS: Record<string, string> = {
  KeyY: 'Z', KeyZ: 'Y',
};

const FINGER_FOR_KEY: Record<string, FingerId> = {
  Digit1: 'left-little', Digit2: 'left-ring', Digit3: 'left-middle',
  Digit4: 'left-index', Digit5: 'left-index', Digit6: 'right-index',
  Digit7: 'right-index', Digit8: 'right-middle', Digit9: 'right-ring',
  Digit0: 'right-little', Minus: 'right-little', Equal: 'right-little',
  Tab: 'left-little', KeyQ: 'left-little', KeyA: 'left-little',
  KeyZ: 'left-little', CapsLock: 'left-little', ShiftLeft: 'left-little',
  ControlLeft: 'left-little',
  KeyW: 'left-ring', KeyS: 'left-ring', KeyX: 'left-ring',
  KeyE: 'left-middle', KeyD: 'left-middle', KeyC: 'left-middle',
  KeyR: 'left-index', KeyF: 'left-index', KeyV: 'left-index',
  KeyT: 'left-index', KeyG: 'left-index', KeyB: 'left-index',
  KeyY: 'right-index', KeyH: 'right-index', KeyN: 'right-index',
  KeyU: 'right-index', KeyJ: 'right-index', KeyM: 'right-index',
  KeyI: 'right-middle', KeyK: 'right-middle', Comma: 'right-middle',
  KeyO: 'right-ring', KeyL: 'right-ring', Period: 'right-ring',
  KeyP: 'right-little', Semicolon: 'right-little', Slash: 'right-little',
  Quote: 'right-little', BracketLeft: 'right-little',
  BracketRight: 'right-little', Backslash: 'right-little',
  Backspace: 'right-little', Enter: 'right-little',
  ShiftRight: 'right-little', ControlRight: 'right-little',
  Space: 'left-thumb',
};

const FINGER_NAMES: Record<FingerId, string> = {
  'left-little': 'Left little finger',
  'left-ring': 'Left ring finger',
  'left-middle': 'Left middle finger',
  'left-index': 'Left index finger',
  'right-index': 'Right index finger',
  'right-middle': 'Right middle finger',
  'right-ring': 'Right ring finger',
  'right-little': 'Right little finger',
  'left-thumb': 'Left thumb',
  'right-thumb': 'Right thumb',
};

const FINGER_TONES: Record<FingerId, string> = {
  'left-little': 'bg-sky-500',
  'left-ring': 'bg-violet-500',
  'left-middle': 'bg-amber-500',
  'left-index': 'bg-emerald-500',
  'right-index': 'bg-emerald-500',
  'right-middle': 'bg-amber-500',
  'right-ring': 'bg-violet-500',
  'right-little': 'bg-sky-500',
  'left-thumb': 'bg-rose-500',
  'right-thumb': 'bg-rose-500',
};

const SHIFTED_LATIN: Record<string, string> = {
  '!': 'Digit1', '@': 'Digit2', '#': 'Digit3', '$': 'Digit4',
  '%': 'Digit5', '^': 'Digit6', '&': 'Digit7', '*': 'Digit8',
  '(': 'Digit9', ')': 'Digit0', '_': 'Minus', '+': 'Equal',
  '{': 'BracketLeft', '}': 'BracketRight', '|': 'Backslash',
  ':': 'Semicolon', '"': 'Quote', '<': 'Comma', '>': 'Period', '?': 'Slash',
};

interface ActiveGuide {
  code: string;
  requiresShift: boolean;
}

function getPrintedKey(code: string, layout: KeyboardLayout): string {
  if (layout === 'azerty') return AZERTY_LABELS[code] ?? keyLabelFromCode(code);
  if (layout === 'qwertz') return QWERTZ_LABELS[code] ?? keyLabelFromCode(code);
  return keyLabelFromCode(code);
}

function keyLabelFromCode(code: string): string {
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  return KEY_ROWS.flat().find((key) => key.code === code)?.label ?? code;
}

function getActiveGuide(
  character: string | undefined,
  layout: KeyboardLayout,
  language: LanguageCode
): ActiveGuide | null {
  if (!character) return null;

  if (language === 'ur') {
    const base = Object.entries(URDU_BASE).find(([, value]) => value === character);
    if (base) return { code: base[0], requiresShift: false };
    const shifted = Object.entries(URDU_SHIFT).find(([, value]) => value === character);
    if (shifted) return { code: shifted[0], requiresShift: true };
  }

  if (character === ' ') return { code: 'Space', requiresShift: false };
  if (character === '\n') return { code: 'Enter', requiresShift: false };

  if (/[A-Z]/.test(character)) {
    const code = KEY_ROWS.flat().find(
      (key) => getPrintedKey(key.code, layout).toUpperCase() === character
    )?.code;
    return code ? { code, requiresShift: true } : null;
  }

  const shiftedCode = SHIFTED_LATIN[character];
  if (shiftedCode) return { code: shiftedCode, requiresShift: true };

  const code = KEY_ROWS.flat().find(
    (key) => getPrintedKey(key.code, layout).toLowerCase() === character.toLowerCase()
  )?.code;
  return code ? { code, requiresShift: false } : null;
}

function getShiftKeyFor(code: string): string {
  const finger = FINGER_FOR_KEY[code];
  return finger?.startsWith('left-') ? 'ShiftRight' : 'ShiftLeft';
}

function Hand({ side, activeFingers }: { side: 'left' | 'right'; activeFingers: FingerId[] }) {
  const order: FingerId[] =
    side === 'left'
      ? ['left-little', 'left-ring', 'left-middle', 'left-index']
      : ['right-index', 'right-middle', 'right-ring', 'right-little'];
  const heights = ['h-10', 'h-12', 'h-14', 'h-12'];
  const isActive = (finger: FingerId) => activeFingers.includes(finger);

  return (
    <div className="flex min-w-[142px] flex-col items-center">
      <div className="relative flex h-[62px] items-end gap-1">
        {order.map((finger, index) => (
          <div
            key={finger}
            aria-label={FINGER_NAMES[finger]}
            className={`w-6 rounded-t-full rounded-b-md border border-slate-300/80 shadow-md transition-all duration-200 ${heights[index]} ${
              isActive(finger)
                ? 'z-10 -translate-y-1 scale-110 border-cyan-300 bg-cyan-400 shadow-[0_0_0_5px_rgba(34,211,238,0.22)]'
                : `${FINGER_TONES[finger]} opacity-65`
            }`}
          />
        ))}
        {side === 'left' ? (
          <div
            aria-label="Left thumb"
            className={`absolute -right-2 bottom-0 h-8 w-7 origin-top-left -rotate-45 rounded-full border border-slate-300/80 shadow-md transition-all ${
              isActive('left-thumb')
                ? 'bg-cyan-400 shadow-[0_0_0_5px_rgba(34,211,238,0.22)]'
                : 'bg-rose-500 opacity-65'
            }`}
          />
        ) : (
          <div
            aria-label="Right thumb"
            className={`absolute -left-2 bottom-0 h-8 w-7 origin-top-right rotate-45 rounded-full border border-slate-300/80 shadow-md transition-all ${
              isActive('right-thumb')
                ? 'bg-cyan-400 shadow-[0_0_0_5px_rgba(34,211,238,0.22)]'
                : 'bg-rose-500 opacity-65'
            }`}
          />
        )}
      </div>
      <div className="h-12 w-[118px] rounded-b-[30px] rounded-t-xl border border-slate-300/80 bg-slate-300/75 shadow-inner dark:border-slate-600 dark:bg-slate-600/70" />
      <span className="mt-1 text-[11px] font-semibold text-slate-500 dark:text-slate-300">
        {side === 'left' ? 'Left hand' : 'Right hand'}
      </span>
    </div>
  );
}

function HandGuide({ activeFingers }: { activeFingers: FingerId[] }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white/80 p-4 dark:border-slate-700 dark:bg-slate-900/60">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">Finger position guide</p>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          Cyan glow = use this finger now
        </span>
      </div>
      <div className="flex flex-wrap items-end justify-center gap-8 py-2">
        <Hand side="left" activeFingers={activeFingers} />
        <Hand side="right" activeFingers={activeFingers} />
      </div>
    </div>
  );
}

interface KeyboardVisualizerProps {
  focusKeys?: string[];
  activeKey?: string;
  keyboardLayout?: KeyboardLayout;
  language?: LanguageCode;
  showHands?: boolean;
}

export function KeyboardVisualizer({
  focusKeys = [],
  activeKey,
  keyboardLayout = 'qwerty',
  language = 'en',
  showHands = false,
}: KeyboardVisualizerProps) {
  const isUrduPhonetic = language === 'ur';
  const effectiveLayout: KeyboardLayout = isUrduPhonetic ? 'phonetic' : keyboardLayout;
  const activeGuide = getActiveGuide(activeKey, effectiveLayout, language);
  const activeCode = activeGuide?.code;
  const shiftCode = activeGuide?.requiresShift && activeCode ? getShiftKeyFor(activeCode) : undefined;
  const activeFinger = activeCode ? FINGER_FOR_KEY[activeCode] : undefined;
  const shiftFinger = shiftCode ? FINGER_FOR_KEY[shiftCode] : undefined;
  const activeFingers = Array.from(
    new Set([activeFinger, shiftFinger].filter((finger): finger is FingerId => Boolean(finger)))
  );
  const focusSet = new Set(focusKeys.map((key) => key.toUpperCase()));
  return (
    <div className="space-y-3">
      <div
        dir="ltr"
        aria-label="Interactive keyboard layout"
        className="overflow-x-auto rounded-2xl border border-[#E4E9F2] bg-[#F5F7FC] p-3 dark:border-[#2A375E] dark:bg-[#0B1228]"
      >
        <div className="min-w-[760px] space-y-1.5 select-none">
          {KEY_ROWS.map((row, rowIndex) => (
            <div
              key={rowIndex}
              className="flex justify-center gap-1"
              style={{ paddingLeft: rowIndex === 1 ? 10 : rowIndex === 2 ? 18 : rowIndex === 3 ? 26 : 0 }}
            >
              {row.map((key) => {
                const label = getPrintedKey(key.code, effectiveLayout);
                const urduLegend = isUrduPhonetic ? (URDU_BASE[key.code] ?? '') : '';
                const urduShiftLegend = isUrduPhonetic ? (URDU_SHIFT[key.code] ?? '') : '';
                const isActive = activeCode === key.code;
                const isShiftActive = shiftCode === key.code;
                const isFocused =
                  focusSet.has(label.toUpperCase()) ||
                  focusSet.has(key.code.toUpperCase()) ||
                  (key.code === 'Space' && focusSet.has('SPACE'));
                const finger = FINGER_FOR_KEY[key.code];
                const tone = finger ? FINGER_TONES[finger] : 'bg-slate-300';
                const width =
                  key.width === 'space'
                    ? 'w-44'
                    : key.width === 'wider'
                      ? 'min-w-[58px] px-2'
                      : key.width === 'wide'
                        ? 'min-w-[44px] px-2'
                        : 'w-[39px] shrink-0';
                const activeClass = isActive
                  ? 'border-cyan-300 bg-cyan-400 text-slate-950 shadow-[0_0_0_3px_rgba(34,211,238,0.25)]'
                  : isShiftActive
                    ? 'border-amber-300 bg-amber-300 text-slate-950 shadow-[0_0_0_3px_rgba(251,191,36,0.2)]'
                    : isFocused
                      ? 'border-[#3157D5] bg-[#3157D5] text-white'
                      : `border-slate-200 bg-white text-slate-800 dark:border-slate-600 dark:bg-[#172344] dark:text-slate-100`;

                return (
                  <div
                    key={key.code}
                    title={`${label}${urduLegend ? ` · ${urduLegend}` : ''}${urduShiftLegend ? ` · Shift: ${urduShiftLegend}` : ''}${finger ? ` · ${FINGER_NAMES[finger]}` : ''}`}
                    aria-label={`${label}${urduLegend ? ` Urdu ${urduLegend}` : ''}`}
                    className={`relative flex h-12 ${width} flex-col justify-between rounded-lg border p-1.5 text-xs font-semibold transition-all duration-150 ${activeClass}`}
                  >
                    <div className="flex items-start justify-between gap-1 leading-none">
                      <span>{label}</span>
                      {urduLegend && (
                        <span className="font-sans text-sm leading-none text-emerald-700 dark:text-emerald-300">
                          {urduLegend}
                        </span>
                      )}
                    </div>
                    {urduShiftLegend && (
                      <span className="text-end font-sans text-[9px] leading-none text-amber-700 dark:text-amber-300">
                        ⇧ {urduShiftLegend}
                      </span>
                    )}
                    {key.width === 'space' ? (
                      <span className="text-center text-[10px]">Space</span>
                    ) : (
                      <span className={`h-1 w-full rounded-full ${isActive || isShiftActive ? 'bg-current/40' : tone + ' opacity-60'}`} />
                    )}
                    {key.code === 'KeyF' || key.code === 'KeyJ' ? (
                      <span className="absolute bottom-1 left-1/2 h-0.5 w-3 -translate-x-1/2 rounded-full bg-current opacity-60" />
                    ) : null}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {activeKey && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-cyan-200 bg-cyan-50 px-4 py-3 text-sm dark:border-cyan-900 dark:bg-cyan-950/40">
          <span className="font-semibold text-slate-700 dark:text-slate-200">Next character:</span>
          <span className="rounded-lg bg-white px-2.5 py-1 text-lg font-bold text-cyan-800 shadow-sm dark:bg-slate-900 dark:text-cyan-200">
            {activeKey === ' ' ? 'Space' : activeKey}
          </span>
          {activeGuide && activeFinger ? (
            <>
              <span className="text-slate-500 dark:text-slate-400">Press</span>
              <strong className="text-slate-900 dark:text-white">{getPrintedKey(activeCode!, keyboardLayout)}</strong>
              <span className="text-slate-500 dark:text-slate-400">with</span>
              <strong className="text-slate-900 dark:text-white">
                {FINGER_NAMES[activeFinger]}
              </strong>
              {activeGuide.requiresShift && (
                <span className="font-semibold text-amber-700 dark:text-amber-300">
                  + hold {shiftCode === 'ShiftLeft' ? 'Right Shift' : 'Left Shift'}
                </span>
              )}
            </>
          ) : (
            <span className="text-slate-600 dark:text-slate-300">
              No direct key mapping in this guide. Use the matching input method on your device.
            </span>
          )}
        </div>
      )}

      {showHands && <HandGuide activeFingers={activeFingers} />}

      {isUrduPhonetic && (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Urdu letters follow the CRULP Phonetic layout. Shifted letters are shown on the guide when they are required.
        </p>
      )}
    </div>
  );
}
