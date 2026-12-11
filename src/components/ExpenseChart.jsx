import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatINR } from '../utils/validation.js';

function CategoryTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <div className="rounded-lg border border-[#EAE7E0] bg-white px-3.5 py-2.5 text-xs shadow-[0_4px_14px_rgba(37,41,35,0.08)]">
      <div className="flex items-center gap-2">
        <span
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: item.color || '#315C4C' }}
        />
        <span className="font-medium text-[#252923]">{item.category}</span>
      </div>
      <div className="mt-1.5 flex items-baseline justify-between gap-4">
        <span className="tabular-nums font-semibold text-[#252923]">
          {formatINR(item.total, true)}
        </span>
        {item.percentage != null && (
          <span className="tabular-nums text-[#5C5F56]">{item.percentage}% of spend</span>
        )}
      </div>
      {item.count != null && (
        <p className="mt-0.5 text-[11px] text-[#5C5F56]">
          {item.count} transaction{item.count === 1 ? '' : 's'}
        </p>
      )}
    </div>
  );
}

function WeeklyTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <div className="rounded-lg border border-[#EAE7E0] bg-white px-3.5 py-2.5 text-xs shadow-[0_4px_14px_rgba(37,41,35,0.08)]">
      <p className="font-medium text-[#252923]">{item.label}</p>
      <p className="mt-1 tabular-nums font-semibold text-[#315C4C]">
        {formatINR(item.total, true)}
      </p>
      {item.count != null && (
        <p className="mt-0.5 text-[11px] text-[#5C5F56]">
          {item.count} expense{item.count === 1 ? '' : 's'}
        </p>
      )}
    </div>
  );
}

export function CategoryBarChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-60 items-center justify-center rounded-lg border border-dashed border-[#EAE7E0] bg-[#F5F2EC]/60 text-[13px] text-[#5C5F56]">
        No expense data to chart yet.
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: 4, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2DDD3" vertical={false} />
          <XAxis
            dataKey="category"
            tick={{ fill: '#5C5F56', fontSize: 12 }}
            axisLine={{ stroke: '#E2DDD3' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#5C5F56', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `₹${v}`}
          />
          <Tooltip cursor={{ fill: '#F5F2EC' }} content={<CategoryTooltip />} />
          <Bar
            dataKey="total"
            radius={[6, 6, 0, 0]}
            maxBarSize={38}
            isAnimationActive={false}
          >
            {data.map((entry) => (
              <Cell key={entry.category} fill={entry.color || '#315C4C'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function WeeklyTrendChart({ data }) {
  if (!data || data.every((d) => d.total === 0)) {
    return (
      <div className="flex h-60 items-center justify-center rounded-lg border border-dashed border-[#EAE7E0] bg-[#F5F2EC]/60 text-[13px] text-[#5C5F56]">
        No weekly expense trend available yet.
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: 4, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2DDD3" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: '#5C5F56', fontSize: 12 }}
            axisLine={{ stroke: '#E2DDD3' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#5C5F56', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `₹${v}`}
          />
          <Tooltip content={<WeeklyTooltip />} />
          <Area
            type="monotone"
            dataKey="total"
            stroke="#315C4C"
            strokeWidth={2}
            fill="#83A58B"
            fillOpacity={0.22}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
