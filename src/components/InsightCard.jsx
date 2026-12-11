import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';

const SEVERITY_MAP = {
  critical: {
    Icon: AlertTriangle,
    iconColor: 'text-[#C46F68]',
    badge: 'bg-[#C46F68]/10 text-[#C46F68] border-[#C46F68]/25',
  },
  warning: {
    Icon: AlertTriangle,
    iconColor: 'text-[#C28B45]',
    badge: 'bg-[#C28B45]/10 text-[#C28B45] border-[#C28B45]/25',
  },
  positive: {
    Icon: CheckCircle2,
    iconColor: 'text-[#438568]',
    badge: 'bg-[#438568]/10 text-[#438568] border-[#438568]/25',
  },
  neutral: {
    Icon: Info,
    iconColor: 'text-[#315C4C]',
    badge: 'bg-[#315C4C]/10 text-[#315C4C] border-[#315C4C]/25',
  },
  info: {
    Icon: Info,
    iconColor: 'text-[#777970]',
    badge: 'bg-[#F5F2EC] text-[#777970] border-[#EAE7E0]',
  },
};

export default function InsightCard({ insight }) {
  const style = SEVERITY_MAP[insight.severity] || SEVERITY_MAP.info;
  const Icon = style.Icon;

  return (
    <div className="rounded-xl border border-[#EAE7E0] bg-white p-4 shadow-[0_1px_2px_rgba(37,41,35,0.03)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconColor}`} strokeWidth={1.75} />
          <div>
            <h4 className="text-[14px] font-medium text-[#252923]">{insight.title}</h4>
            <p className="mt-1 text-[13px] leading-relaxed text-[#5C5F56]">{insight.detail}</p>
          </div>
        </div>
        {insight.metric && (
          <span
            className={`shrink-0 rounded-md border px-2 py-0.5 tabular-nums text-[11px] font-medium ${style.badge}`}
          >
            {insight.metric}
          </span>
        )}
      </div>
    </div>
  );
}
