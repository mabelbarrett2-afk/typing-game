interface AdSlotProps {
  placement: string;
}

/**
 * Reserved AdSense-ready layout placeholder.
 * Never rendered inside active tests, typing inputs, or any 3D game screen.
 */
export function AdSlot({ placement }: AdSlotProps) {
  return (
    <aside
      aria-label="Advertisement placeholder"
      className="my-8 rounded-2xl border border-dashed border-[#CBD4E6] dark:border-[#3B4569] bg-white/70 dark:bg-[#172344]/60 px-6 py-5 text-center"
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-[#68738A] dark:text-[#A4AAC7]">
        Advertisement
      </p>
      <p className="text-xs text-[#68738A] dark:text-[#A4AAC7] mt-1">
        Reserved AdSense slot ({placement}) — disabled until publisher configuration is active.
      </p>
    </aside>
  );
}
