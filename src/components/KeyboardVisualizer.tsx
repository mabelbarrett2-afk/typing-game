const KEY_ROWS = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';'],
  ['Shift', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.'],
];

interface KeyboardVisualizerProps {
  focusKeys?: string[];
  activeKey?: string;
}

export function KeyboardVisualizer({ focusKeys = [], activeKey }: KeyboardVisualizerProps) {
  const focusSet = new Set(focusKeys.map((k) => k.toUpperCase()));
  const activeUpper = activeKey?.toUpperCase();

  return (
    <div
      dir="ltr"
      aria-label="Keyboard key focus layout"
      className="rounded-2xl border border-[#E4E9F2] dark:border-[#2A375E] bg-[#F5F7FC] dark:bg-[#0B1228] p-4 select-none overflow-x-auto"
    >
      <div className="min-w-[460px] space-y-2">
        {KEY_ROWS.map((row, rowIndex) => (
          <div
            key={rowIndex}
            className="flex justify-center gap-1.5"
            style={{ paddingLeft: `${rowIndex * 10}px` }}
          >
            {row.map((keyLabel) => {
              const upper = keyLabel.toUpperCase();
              const isFocused = focusSet.has(upper);
              const isActive = activeUpper === upper;
              const isAnchor = upper === 'F' || upper === 'J';
              return (
                <div
                  key={keyLabel}
                  className={`h-9 ${
                    keyLabel === 'Shift' ? 'px-3' : 'w-9'
                  } rounded-lg flex flex-col items-center justify-center text-xs font-mono-num font-semibold border transition-colors ${
                    isActive
                      ? 'bg-[#26C6DA] text-[#001F24] border-[#26C6DA]'
                      : isFocused
                        ? 'bg-[#3157D5] text-white border-[#3157D5]'
                        : 'bg-white dark:bg-[#172344] text-[#18233F] dark:text-[#E6ECFF] border-[#E4E9F2] dark:border-[#3B4569]'
                  }`}
                >
                  <span>{keyLabel}</span>
                  {isAnchor && (
                    <span className="w-2.5 h-0.5 rounded-full bg-current opacity-60 mt-0.5" />
                  )}
                </div>
              );
            })}
          </div>
        ))}
        <div className="flex justify-center pt-0.5">
          <div
            className={`w-52 h-9 rounded-lg flex items-center justify-center text-xs font-mono-num font-semibold border ${
              focusSet.has('SPACE') || activeUpper === ' '
                ? 'bg-[#3157D5] text-white border-[#3157D5]'
                : 'bg-white dark:bg-[#172344] text-[#5B657C] dark:text-[#A4AAC7] border-[#E4E9F2] dark:border-[#3B4569]'
            }`}
          >
            Space
          </div>
        </div>
      </div>
    </div>
  );
}
