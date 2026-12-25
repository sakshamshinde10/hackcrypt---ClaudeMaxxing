import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

type Point = { label: string; value: number; color?: string };

const axis = { axisLine: false, tickLine: false, tick: { fontSize: 11, fill: '#858995' } } as const;
const tooltip = {
  contentStyle: { border: '1px solid #E9EBEF', borderRadius: 6, fontSize: 12, boxShadow: '0 8px 24px rgba(23,28,61,.10)', padding: '6px 10px' },
  labelStyle: { color: '#858995' },
  itemStyle: { color: '#171C3D' },
} as const;

export function TrendChart({ data, name, height = 220 }: { data: Point[]; name: string; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 18, bottom: 0, left: -22 }}>
        <defs>
          <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FF952B" stopOpacity={0.22} />
            <stop offset="100%" stopColor="#FF952B" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="#F1F2F5" />
        <XAxis dataKey="label" {...axis} interval="preserveStartEnd" />
        <YAxis {...axis} allowDecimals={false} />
        <Tooltip {...tooltip} cursor={{ stroke: '#6A9BE8', strokeWidth: 1 }} />
        <Area type="linear" dataKey="value" name={name} stroke="#FF952B" strokeWidth={1.6} fill="url(#fill)" isAnimationActive={false}
          activeDot={{ r: 4, fill: '#fff', stroke: '#6A9BE8', strokeWidth: 1.5 }} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function Bars({ data, name, height = 220 }: { data: Point[]; name: string; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 10, right: 18, bottom: 0, left: -22 }}>
        <CartesianGrid vertical={false} stroke="#F1F2F5" />
        <XAxis dataKey="label" {...axis} interval={0} />
        <YAxis {...axis} allowDecimals={false} />
        <Tooltip {...tooltip} cursor={{ fill: '#F5F6F8' }} />
        <Bar dataKey="value" name={name} barSize={22} radius={[3, 3, 0, 0]} isAnimationActive={false}>
          {data.map((d) => <Cell key={d.label} fill={d.color ?? '#FF952B'} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
