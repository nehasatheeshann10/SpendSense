export default function SummaryCard({
  title,
  value,
  sublabel,
  valueTone = 'default',
  variant = 'default',
  badge = null,
}) {
  const toneClass =
    valueTone === 'positive'
      ? 'text-[#315C4C]'
      : valueTone === 'negative'
        ? 'text-[#C46F68]'
        : 'text-[#252923]';

  const variantClass =
    variant === 'highlight'
      ? 'bg-[#F3F8F5] border-[#315C4C]/25'
      : 'bg-white border-[#EAE7E0]';

  return (
    <div
      className={`flex flex-col justify-between rounded-xl border p-5 shadow-[0_1px_3px_rgba(37,41,35,0.04),0_1px_2px_rgba(37,41,35,0.02)] ${variantClass}`}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <p className="text-[14px] font-medium text-[#5C5F56]">{title}</p>
          {badge}
        </div>
        <p
          className={`mt-2.5 tabular-nums text-[26px] leading-tight font-semibold tracking-tight ${toneClass}`}
        >
          {value}
        </p>
      </div>
      {sublabel && <p className="mt-3 text-[13px] leading-relaxed text-[#5C5F56]">{sublabel}</p>}
    </div>
  );
}
