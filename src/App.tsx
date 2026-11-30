import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  ClipboardCheck,
  Clock3,
  Copy,
  Edit3,
  Eye,
  Filter,
  Headphones,
  History,
  LayoutDashboard,
  Menu,
  MessageSquareWarning,
  MoreHorizontal,
  Pause,
  Phone,
  PhoneCall,
  Play,
  Plus,
  Search,
  Settings,
  Sparkles,
  Target,
  Trash2,
  UserRound,
  Users,
  X,
  Zap,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  activityData,
  calls,
  dateForOffset,
  initialFollowUps,
  salespeople,
  teamData,
  type Call,
  type FollowUp,
} from "./data";

type Page = "overview" | "calls" | "insights" | "followups" | "team";
type Toast = { id: number; text: string };

const navItems = [
  { id: "overview" as Page, label: "Overview", icon: LayoutDashboard },
  { id: "calls" as Page, label: "Call History", icon: History },
  { id: "insights" as Page, label: "AI Insights", icon: Sparkles },
  { id: "followups" as Page, label: "Follow-ups", icon: ClipboardCheck },
  { id: "team" as Page, label: "Team Monitoring", icon: Users },
];

const initials = (name: string) =>
  name
    .split(" ")
    .map((n) => n[0])
    .join("");
const fmtDate = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
const badgeTone: Record<string, string> = {
  Answered: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Complete: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Completed: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  High: "bg-rose-50 text-rose-700 ring-rose-600/20",
  Missed: "bg-amber-50 text-amber-700 ring-amber-600/20",
  Pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
  Medium: "bg-amber-50 text-amber-700 ring-amber-600/20",
  "Needs review": "bg-violet-50 text-violet-700 ring-violet-600/20",
  Overdue: "bg-rose-50 text-rose-700 ring-rose-600/20",
  Failed: "bg-slate-100 text-slate-600 ring-slate-500/20",
  Low: "bg-slate-100 text-slate-600 ring-slate-500/20",
};

function Badge({ children, dot = false }: { children: string; dot?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold ring-1 ring-inset ${badgeTone[children] || "bg-blue-50 text-blue-700 ring-blue-600/20"}`}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

function Avatar({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) {
  const colors = [
    "bg-blue-100 text-blue-700",
    "bg-violet-100 text-violet-700",
    "bg-cyan-100 text-cyan-700",
    "bg-amber-100 text-amber-700",
  ];
  return (
    <span
      className={`${size === "sm" ? "h-7 w-7 text-[10px]" : size === "lg" ? "h-12 w-12 text-sm" : "h-9 w-9 text-xs"} ${colors[name.length % colors.length]} inline-flex shrink-0 items-center justify-center rounded-full font-bold`}
    >
      {initials(name)}
    </span>
  );
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,.03)] ${className}`}
    >
      {children}
    </div>
  );
}

function Empty({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <Search className="mb-3 h-8 w-8 text-slate-300" />
      <p className="font-semibold text-slate-800">{title}</p>
      <p className="mt-1 text-sm text-slate-500">{body}</p>
    </div>
  );
}

function SearchBox({
  value,
  onChange,
  placeholder = "Search...",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="relative block">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
      />
    </label>
  );
}

function Select({
  value,
  onChange,
  children,
  className = "",
}: {
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600 focus:border-blue-400 focus:ring-4 focus:ring-blue-50 ${className}`}
    >
      {children}
    </select>
  );
}

function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
      <div>
        <h2 className="font-semibold text-slate-900">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function CallTable({
  data,
  onCall,
  compact = false,
}: {
  data: Call[];
  onCall: (call: Call) => void;
  compact?: boolean;
}) {
  return (
    <div className="overflow-x-auto scrollbar-thin">
      <table className="w-full min-w-[820px] text-left">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <th className="px-5 py-3">Customer</th>
            {!compact && <th className="px-4 py-3">Phone</th>}
            <th className="px-4 py-3">Salesperson</th>
            <th className="px-4 py-3">Direction</th>
            <th className="px-4 py-3">Date & time</th>
            <th className="px-4 py-3">Duration</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">AI analysis</th>
          </tr>
        </thead>
        <tbody>
          {data.map((call) => (
            <tr
              key={call.id}
              onClick={() => onCall(call)}
              className="group cursor-pointer border-b border-slate-100 text-sm transition hover:bg-blue-50/40"
            >
              <td className="px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <Avatar name={call.customer} size="sm" />
                  <div>
                    <p className="font-semibold text-slate-800">{call.customer}</p>
                    <p className="text-xs text-slate-400">{call.id}</p>
                  </div>
                </div>
              </td>
              {!compact && <td className="px-4 py-3.5 text-slate-500">{call.phone}</td>}
              <td className="px-4 py-3.5 text-slate-600">{call.salesperson}</td>
              <td className="px-4 py-3.5">
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  {call.direction === "Incoming" ? (
                    <ArrowDownLeft className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <ArrowUpRight className="h-3.5 w-3.5 text-blue-500" />
                  )}
                  {call.direction}
                </span>
              </td>
              <td className="px-4 py-3.5">
                <p className="text-slate-700">{fmtDate(call.date)}</p>
                <p className="text-xs text-slate-400">{call.time}</p>
              </td>
              <td className="px-4 py-3.5 font-medium text-slate-600">{call.duration}</td>
              <td className="px-4 py-3.5">
                <Badge>{call.status}</Badge>
              </td>
              <td className="px-4 py-3.5">
                <Badge dot>{call.analysis}</Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs shadow-lg">
      <p className="mb-2 font-semibold text-slate-700">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }} className="mt-1 capitalize">
          {p.name}: <b>{p.value}</b>
        </p>
      ))}
    </div>
  );
}

function Overview({ onCall, go }: { onCall: (c: Call) => void; go: (p: Page) => void }) {
  const today = activityData.at(-1)!;
  const yesterday = activityData.at(-2)!;
  const change = (current: number, previous: number) => {
    const value = ((current - previous) / previous) * 100;
    return `${value >= 0 ? "+" : ""}${value.toFixed(1)}%`;
  };
  const kpis = [
    {
      label: "Total Calls",
      value: String(today.total),
      change: change(today.total, yesterday.total),
      favorable: true,
      icon: PhoneCall,
      color: "blue",
    },
    {
      label: "Answered Calls",
      value: String(today.answered),
      change: change(today.answered, yesterday.answered),
      favorable: true,
      icon: CheckCircle2,
      color: "emerald",
    },
    {
      label: "Missed Calls",
      value: String(today.missed),
      change: change(today.missed, yesterday.missed),
      favorable: today.missed <= yesterday.missed,
      icon: Phone,
      color: "amber",
    },
    {
      label: "Avg. Call Duration",
      value: "04:38",
      change: "+5.3%",
      favorable: true,
      icon: Clock3,
      color: "violet",
    },
    {
      label: "Follow-ups Pending",
      value: "18",
      change: "+4",
      favorable: false,
      icon: ClipboardCheck,
      color: "rose",
    },
  ];
  const outcomes = [
    { name: "Answered", value: today.answered, color: "#2563eb" },
    { name: "Missed", value: today.missed, color: "#f59e0b" },
    { name: "Failed", value: today.failed, color: "#cbd5e1" },
  ];
  const attention = [
    {
      title: "4 missed calls need a callback",
      detail: "Two have been waiting over 24 hours",
      icon: Phone,
      tone: "text-amber-600 bg-amber-50",
      page: "calls" as Page,
    },
    {
      title: "3 high-interest leads have no task",
      detail: "Potential next steps were identified by AI",
      icon: Target,
      tone: "text-blue-600 bg-blue-50",
      page: "insights" as Page,
    },
    {
      title: "2 commitments are overdue",
      detail: "Assigned to Olivia and Daniel",
      icon: Clock3,
      tone: "text-rose-600 bg-rose-50",
      page: "followups" as Page,
    },
    {
      title: "2 conversations need review",
      detail: "Possible expectation mismatch detected",
      icon: MessageSquareWarning,
      tone: "text-violet-600 bg-violet-50",
      page: "insights" as Page,
    },
  ];
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {kpis.map((k) => (
          <Card
            key={k.label}
            className="rounded-xl p-4 transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className={`rounded-lg bg-${k.color}-50 p-2 text-${k.color}-600`}>
                <k.icon className="h-4 w-4" />
              </span>
              <span
                className={`text-xs font-semibold ${k.favorable ? "text-emerald-600" : "text-rose-600"}`}
              >
                {k.change}
              </span>
            </div>
            <p className="mt-4 text-2xl font-bold tracking-tight text-slate-900">{k.value}</p>
            <p className="mt-1 text-xs font-medium text-slate-500">{k.label}</p>
          </Card>
        ))}
      </div>
      <Card className="rounded-xl">
        <SectionHeader
          title="Today vs Yesterday"
          subtitle={`${fmtDate(today.date)} compared with ${fmtDate(yesterday.date)}`}
        />
        <div className="grid divide-y divide-slate-100 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {[
            { label: "Total calls", today: today.total, yesterday: yesterday.total },
            { label: "Answered", today: today.answered, yesterday: yesterday.answered },
            { label: "Missed", today: today.missed, yesterday: yesterday.missed },
          ].map((metric) => {
            const delta = ((metric.today - metric.yesterday) / metric.yesterday) * 100;
            const favorable = metric.label === "Missed" ? delta <= 0 : delta >= 0;
            return (
              <div key={metric.label} className="flex items-center justify-between px-5 py-4">
                <div>
                  <p className="text-xs font-semibold text-slate-500">{metric.label}</p>
                  <p className="mt-1 text-xl font-bold text-slate-900">
                    {metric.today}
                    <span className="ml-2 text-xs font-medium text-slate-400">today</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-slate-600">{metric.yesterday}</p>
                  <p className="text-[11px] text-slate-400">yesterday</p>
                  <p
                    className={`mt-1 text-xs font-bold ${favorable ? "text-emerald-600" : "text-rose-600"}`}
                  >
                    {change(metric.today, metric.yesterday)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
      <div className="grid gap-5 xl:grid-cols-[1.65fr_1fr]">
        <Card className="rounded-xl">
          <SectionHeader
            title="Call activity trend"
            subtitle={`Seven days ending today, ${fmtDate(today.date)}`}
          />
          <div className="h-72 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityData}>
                <defs>
                  <linearGradient id="in" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#eef2f7" vertical={false} />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 12 }}
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <Tooltip content={<ChartTooltip />} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="outgoing"
                  stroke="#2563eb"
                  strokeWidth={2.5}
                  fill="url(#in)"
                />
                <Area
                  type="monotone"
                  dataKey="incoming"
                  stroke="#8b5cf6"
                  strokeWidth={2.5}
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="rounded-xl">
          <SectionHeader
            title="Today's call outcomes"
            subtitle={`${today.total} calls on ${fmtDate(today.date)}`}
          />
          <div className="flex h-72 items-center px-5">
            <div className="h-52 w-1/2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={outcomes}
                    dataKey="value"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                  >
                    {outcomes.map((x) => (
                      <Cell key={x.name} fill={x.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-1/2 space-y-4">
              {outcomes.map((x) => (
                <div key={x.name}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-slate-600">
                      <i className="h-2 w-2 rounded-full" style={{ background: x.color }} />
                      {x.name}
                    </span>
                    <b>{Math.round((x.value / today.total) * 100)}%</b>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.2fr_.8fr]">
        <Card className="rounded-xl">
          <SectionHeader
            title="Team performance comparison"
            subtitle="Call volume and high-interest leads"
          />
          <div className="h-64 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={teamData}>
                <CartesianGrid stroke="#eef2f7" vertical={false} />
                <XAxis dataKey="short" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                <Tooltip content={<ChartTooltip />} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="calls" fill="#2563eb" radius={[4, 4, 0, 0]} />
                <Bar dataKey="high" name="High interest" fill="#93c5fd" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="rounded-xl">
          <SectionHeader title="Needs attention" subtitle="Prioritized by urgency" />
          <div className="divide-y divide-slate-100">
            {attention.map((x) => (
              <button
                key={x.title}
                onClick={() => go(x.page)}
                className="flex w-full items-center gap-3 px-5 py-3.5 text-left transition hover:bg-slate-50"
              >
                <span className={`rounded-lg p-2 ${x.tone}`}>
                  <x.icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-slate-800">{x.title}</span>
                  <span className="block truncate text-xs text-slate-500">{x.detail}</span>
                </span>
                <ChevronRight className="h-4 w-4 text-slate-300" />
              </button>
            ))}
          </div>
        </Card>
      </div>
      <Card className="rounded-xl">
        <SectionHeader
          title="Recent calls"
          subtitle="Latest customer conversations"
          action={
            <button
              onClick={() => go("calls")}
              className="text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              View all
            </button>
          }
        />
        <CallTable data={calls.slice(0, 6)} onCall={onCall} compact />
      </Card>
    </div>
  );
}

function CallHistory({ onCall }: { onCall: (c: Call) => void }) {
  const [search, setSearch] = useState(""),
    [person, setPerson] = useState("All"),
    [direction, setDirection] = useState("All"),
    [status, setStatus] = useState("All"),
    [date, setDate] = useState("Today");
  const filtered = useMemo(
    () =>
      calls.filter(
        (c) =>
          `${c.customer} ${c.phone}`.toLowerCase().includes(search.toLowerCase()) &&
          (person === "All" || c.salesperson === person) &&
          (direction === "All" || c.direction === direction) &&
          (status === "All" || c.status === status) &&
          (date === "All" ||
            (date === "Today" && c.date === dateForOffset(0)) ||
            (date === "Yesterday" && c.date === dateForOffset(-1)) ||
            (date === "7" && c.date >= dateForOffset(-6))),
      ),
    [search, person, direction, status, date],
  );
  const clear = () => {
    setSearch("");
    setPerson("All");
    setDirection("All");
    setStatus("All");
    setDate("All");
  };
  return (
    <div className="space-y-5">
      <Card className="rounded-xl p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1.6fr_1fr_1fr_1fr_1fr_auto]">
          <SearchBox value={search} onChange={setSearch} placeholder="Search customer or phone" />
          <Select value={person} onChange={setPerson}>
            <option>All</option>
            {salespeople.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </Select>
          <Select value={direction} onChange={setDirection}>
            <option>All</option>
            <option>Incoming</option>
            <option>Outgoing</option>
          </Select>
          <Select value={status} onChange={setStatus}>
            <option>All</option>
            <option>Answered</option>
            <option>Missed</option>
            <option>Failed</option>
          </Select>
          <Select value={date} onChange={setDate}>
            <option value="Today">Today</option>
            <option value="Yesterday">Yesterday</option>
            <option value="All">Any date</option>
            <option value="7">Last 7 days</option>
          </Select>
          <button
            onClick={clear}
            className="h-10 whitespace-nowrap rounded-lg px-3 text-sm font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            Clear filters
          </button>
        </div>
      </Card>
      <Card className="rounded-xl">
        <SectionHeader
          title="All calls"
          subtitle={`${filtered.length} of ${calls.length} records`}
        />
        {filtered.length ? (
          <CallTable data={filtered} onCall={onCall} />
        ) : (
          <Empty title="No calls found" body="Try adjusting or clearing your filters." />
        )}
      </Card>
    </div>
  );
}

function RecordingPlayer({ duration }: { duration: string }) {
  const [playing, setPlaying] = useState(false),
    [progress, setProgress] = useState(22),
    [speed, setSpeed] = useState("1x");
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setProgress((v) => (v >= 100 ? 0 : v + 0.5)), 200);
    return () => clearInterval(t);
  }, [playing]);
  return (
    <Card className="rounded-xl p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Headphones className="h-4 w-4 text-blue-600" />
          <span className="text-sm font-semibold">Sample Recording</span>
          <Badge>Demo only</Badge>
        </div>
        <span className="text-xs text-slate-400">Simulated audio playback</span>
      </div>
      <div className="flex items-center gap-4">
        <button
          onClick={() => setPlaying(!playing)}
          aria-label={playing ? "Pause" : "Play"}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-blue-600 text-white transition hover:bg-blue-700"
        >
          {playing ? (
            <Pause className="h-4 w-4" fill="currentColor" />
          ) : (
            <Play className="ml-0.5 h-4 w-4" fill="currentColor" />
          )}
        </button>
        <span className="w-9 text-xs tabular-nums text-slate-500">
          {Math.floor(((progress / 100) * 374) / 60)
            .toString()
            .padStart(2, "0")}
          :
          {Math.floor(((progress / 100) * 374) % 60)
            .toString()
            .padStart(2, "0")}
        </span>
        <input
          aria-label="Recording progress"
          type="range"
          value={progress}
          onChange={(e) => setProgress(+e.target.value)}
          className="h-1.5 flex-1 accent-blue-600"
        />
        <span className="text-xs tabular-nums text-slate-500">{duration}</span>
        <select
          value={speed}
          onChange={(e) => setSpeed(e.target.value)}
          className="rounded-md border border-slate-200 px-2 py-1.5 text-xs font-semibold"
        >
          <option>0.75x</option>
          <option>1x</option>
          <option>1.25x</option>
          <option>1.5x</option>
          <option>2x</option>
        </select>
      </div>
    </Card>
  );
}

function InsightBlock({
  icon: Icon,
  title,
  children,
  tone = "blue",
}: {
  icon: any;
  title: string;
  children: React.ReactNode;
  tone?: string;
}) {
  return (
    <Card className="rounded-xl p-5">
      <div className="mb-4 flex items-center gap-2.5">
        <span className={`rounded-lg bg-${tone}-50 p-2 text-${tone}-600`}>
          <Icon className="h-4 w-4" />
        </span>
        <h3 className="text-sm font-bold tracking-wide text-slate-800">{title}</h3>
      </div>
      {children}
    </Card>
  );
}

function CallDetail({
  call,
  onBack,
  reviewed,
  setReviewed,
  onCreate,
  notify,
}: {
  call: Call;
  onBack: () => void;
  reviewed: boolean;
  setReviewed: () => void;
  onCreate: (c: Call) => void;
  notify: (s: string) => void;
}) {
  const [transcriptSearch, setTranscriptSearch] = useState("");
  const copy = async () => {
    await navigator.clipboard.writeText(call.summary);
    notify("AI summary copied to clipboard");
  };
  const transcript = call.transcript.filter((x) =>
    `${x.speaker} ${x.text}`.toLowerCase().includes(transcriptSearch.toLowerCase()),
  );
  return (
    <div className="space-y-5">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to calls
      </button>
      <Card className="rounded-xl p-5">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <Avatar name={call.customer} size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold">{call.customer}</h1>
                <Badge>{call.status}</Badge>
              </div>
              <p className="mt-1 text-sm text-slate-500">
                {call.phone} · {call.salesperson}
              </p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                <span>
                  {fmtDate(call.date)}, {call.time}
                </span>
                <span>{call.duration}</span>
                <span>{call.direction}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={setReviewed}
              disabled={reviewed}
              className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold ${reviewed ? "bg-emerald-50 text-emerald-700" : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
            >
              {reviewed ? <Check className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {reviewed ? "Reviewed" : "Mark as Reviewed"}
            </button>
            <button
              onClick={() => onCreate(call)}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Create Follow-up
            </button>
            <button
              onClick={copy}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Copy className="h-4 w-4" />
              Copy Summary
            </button>
          </div>
        </div>
      </Card>
      <RecordingPlayer duration={call.duration} />
      <div className="grid items-start gap-5 xl:grid-cols-[1fr_290px]">
        <div className="space-y-5">
          <InsightBlock icon={Sparkles} title="AI CALL SUMMARY">
            <p className="text-sm leading-6 text-slate-600">{call.summary}</p>
          </InsightBlock>
          <div className="grid gap-5 md:grid-cols-2">
            <InsightBlock icon={Target} title="CUSTOMER REQUIREMENTS" tone="violet">
              <ul className="space-y-2">
                {call.requirements.length ? (
                  call.requirements.map((x) => (
                    <li key={x} className="flex gap-2 text-sm text-slate-600">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-violet-500" />
                      {x}
                    </li>
                  ))
                ) : (
                  <li className="text-sm text-slate-400">No requirements captured.</li>
                )}
              </ul>
            </InsightBlock>
            <InsightBlock icon={Activity} title="CUSTOMER INTEREST LEVEL" tone="emerald">
              <div className="mb-3 flex items-center gap-3">
                <Badge>{call.interest}</Badge>
                <div className="h-2 flex-1 rounded-full bg-slate-100">
                  <div
                    className={`h-2 rounded-full ${call.interest === "High" ? "w-[86%] bg-emerald-500" : call.interest === "Medium" ? "w-[58%] bg-amber-500" : "w-[28%] bg-slate-400"}`}
                  />
                </div>
              </div>
              <p className="text-sm leading-6 text-slate-600">{call.interestReason}</p>
            </InsightBlock>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <InsightBlock icon={AlertCircle} title="OBJECTIONS DETECTED" tone="amber">
              <div className="flex flex-wrap gap-2">
                {call.objections.length ? (
                  call.objections.map((x) => (
                    <span
                      key={x}
                      className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800"
                    >
                      {x}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-slate-400">No objection identified.</span>
                )}
              </div>
            </InsightBlock>
            <InsightBlock icon={ClipboardCheck} title="COMMITMENTS MADE" tone="blue">
              <div className="space-y-3">
                {call.commitments.map((x) => (
                  <div key={x.text} className="text-sm">
                    <p className="font-semibold text-slate-700">{x.owner}</p>
                    <p className="mt-0.5 text-slate-500">
                      {x.text}{" "}
                      {x.due && <span className="font-medium text-blue-600">· {x.due}</span>}
                    </p>
                  </div>
                ))}
              </div>
            </InsightBlock>
          </div>
          {call.miscommunication && (
            <InsightBlock
              icon={MessageSquareWarning}
              title="POSSIBLE MISCOMMUNICATION · NEEDS REVIEW"
              tone="rose"
            >
              <div className="rounded-lg border border-rose-100 bg-rose-50/60 p-3 text-sm leading-6 text-rose-900">
                {call.miscommunication}
                <p className="mt-2 text-xs text-rose-600">
                  AI-generated observation. Verify against the conversation before taking action.
                </p>
              </div>
            </InsightBlock>
          )}
          <InsightBlock icon={Zap} title="NEXT BEST ACTION" tone="blue">
            <div className="flex items-start gap-3 rounded-lg bg-blue-50 p-4">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-blue-600 text-xs font-bold text-white">
                1
              </span>
              <div>
                <p className="text-sm font-semibold text-blue-950">{call.nextAction}</p>
                <p className="mt-1 text-xs text-blue-700">
                  Recommended from the conversation context and stated commitments.
                </p>
              </div>
            </div>
          </InsightBlock>
          <Card className="rounded-xl">
            <SectionHeader
              title="Transcript"
              subtitle={`${call.transcript.length} conversation segments`}
              action={
                <div className="w-52">
                  <SearchBox
                    value={transcriptSearch}
                    onChange={setTranscriptSearch}
                    placeholder="Search transcript"
                  />
                </div>
              }
            />
            <div className="max-h-[560px] divide-y divide-slate-100 overflow-auto p-5 scrollbar-thin">
              {transcript.length ? (
                transcript.map((line, i) => (
                  <div key={`${line.time}-${i}`} className="flex gap-4 py-4 first:pt-0">
                    <span className="w-10 shrink-0 pt-1 text-xs tabular-nums text-slate-400">
                      {line.time}
                    </span>
                    <Avatar name={line.speaker} size="sm" />
                    <div>
                      <p
                        className={`text-xs font-bold ${line.speaker === "Customer" ? "text-violet-700" : "text-blue-700"}`}
                      >
                        {line.speaker}
                      </p>
                      <p className="mt-1 text-sm leading-6 text-slate-600">{line.text}</p>
                    </div>
                  </div>
                ))
              ) : (
                <Empty title="No transcript matches" body="Try another keyword." />
              )}
            </div>
          </Card>
        </div>
        <div className="sticky top-20 space-y-4">
          <Card className="rounded-xl p-5">
            <p className="text-sm font-bold">AI insights</p>
            <div className="mt-5 space-y-5">
              {[
                [
                  "Interest score",
                  call.interest === "High" ? 86 : call.interest === "Medium" ? 58 : 28,
                  "emerald",
                ],
                ["Call quality", call.quality, "blue"],
              ].map(([label, value, color]: any) => (
                <div key={label}>
                  <div className="mb-2 flex justify-between text-xs">
                    <span className="text-slate-500">{label}</span>
                    <b>{value}/100</b>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100">
                    <div
                      className={`h-2 rounded-full bg-${color}-500`}
                      style={{ width: `${value}%` }}
                    />
                  </div>
                </div>
              ))}
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Follow-up priority</span>
                <Badge>{call.interest === "High" ? "High" : "Medium"}</Badge>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Analysis status</span>
                <Badge>{call.analysis}</Badge>
              </div>
            </div>
          </Card>
          <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
            <div className="flex gap-2">
              <CircleHelp className="h-4 w-4 shrink-0 text-blue-600" />
              <p className="text-xs leading-5 text-blue-800">
                AI insights are sample data and should be reviewed by a manager before being used
                for decisions.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AIInsights({ onCall }: { onCall: (c: Call) => void }) {
  const [filter, setFilter] = useState("All");
  const categories = ["All", "High interest", "Objections", "Miscommunication", "Manager review"];
  const insights = calls
    .filter(
      (c) =>
        filter === "All" ||
        (filter === "High interest" && c.interest === "High") ||
        (filter === "Objections" && c.objections.length) ||
        (filter === "Miscommunication" && c.miscommunication) ||
        (filter === "Manager review" && c.analysis === "Needs review"),
    )
    .slice(0, 8);
  const objections = ["Pricing", "Product features", "Timing", "Competitor", "Trust"].map(
    (name) => ({ name, value: calls.filter((c) => c.objections.includes(name)).length }),
  );
  const interests = ["High", "Medium", "Low"].map((name, i) => ({
    name,
    value: calls.filter((c) => c.interest === name).length,
    color: ["#2563eb", "#f59e0b", "#94a3b8"][i],
  }));
  return (
    <div className="space-y-5">
      <div className="flex gap-2 overflow-auto pb-1">
        {categories.map((x) => (
          <button
            key={x}
            onClick={() => setFilter(x)}
            className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold transition ${filter === x ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300"}`}
          >
            {x}
          </button>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="rounded-xl">
          <SectionHeader title="Common objections" subtitle="Across analyzed calls" />
          <div className="h-64 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={objections}>
                <CartesianGrid horizontal={false} stroke="#eef2f7" />
                <XAxis type="number" axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={105}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="value" fill="#2563eb" radius={[0, 5, 5, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="rounded-xl">
          <SectionHeader title="Customer interest levels" subtitle="AI-estimated buying intent" />
          <div className="flex h-64 items-center px-6">
            <div className="h-52 w-1/2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={interests} dataKey="value" innerRadius={50} outerRadius={76}>
                    {interests.map((x) => (
                      <Cell key={x.name} fill={x.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-1/2 space-y-4">
              {interests.map((x) => (
                <div key={x.name} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-slate-600">
                    <i className="h-2 w-2 rounded-full" style={{ background: x.color }} />
                    {x.name}
                  </span>
                  <b>{x.value}</b>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
      <div>
        <div className="mb-3 flex items-end justify-between">
          <div>
            <h2 className="font-semibold">Insight feed</h2>
            <p className="text-xs text-slate-500">{insights.length} relevant conversations</p>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {insights.map((c) => (
            <button
              key={c.id}
              onClick={() => onCall(c)}
              className="rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Avatar name={c.customer} size="sm" />
                  <div>
                    <p className="text-sm font-semibold">{c.customer}</p>
                    <p className="text-xs text-slate-400">{c.salesperson}</p>
                  </div>
                </div>
                <Badge>{c.interest}</Badge>
              </div>
              <p className="mt-4 line-clamp-2 text-sm leading-6 text-slate-600">
                {c.miscommunication || c.summary}
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <span className="text-slate-400">{fmtDate(c.date)}</span>
                <span className="font-semibold text-blue-600">Open analysis →</span>
              </div>
            </button>
          ))}
        </div>
        {!insights.length && (
          <Card className="rounded-xl">
            <Empty title="No insights found" body="Choose another category." />
          </Card>
        )}
      </div>
    </div>
  );
}

function FollowUpModal({
  initial,
  onSave,
  onClose,
}: {
  initial?: Partial<FollowUp>;
  onSave: (x: FollowUp) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    customer: initial?.customer || "",
    salesperson: initial?.salesperson || salespeople[0],
    action: initial?.action || "",
    due: initial?.due || dateForOffset(1),
    priority: initial?.priority || "Medium",
  });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.customer.trim() || !form.action.trim()) return;
    onSave({
      id: initial?.id || `F-${Date.now()}`,
      callId: initial?.callId || "",
      status: initial?.status || "Pending",
      ...form,
    } as FollowUp);
  };
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-950/35 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form onSubmit={submit} className="w-full max-w-lg rounded-xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div>
            <h2 className="font-bold">{initial?.id ? "Edit follow-up" : "Add follow-up"}</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Create a clear next step for the sales team.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="space-y-4 p-5">
          {[
            ["Customer name", "customer", "Maya Chen"],
            ["Action description", "action", "Send quotation and arrange demo"],
          ].map(([label, key, placeholder]) => (
            <label key={key} className="block text-sm font-semibold text-slate-700">
              {label}
              <input
                required
                value={(form as any)[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                placeholder={placeholder}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
              />
            </label>
          ))}
          <label className="block text-sm font-semibold text-slate-700">
            Assigned salesperson
            <Select
              value={form.salesperson}
              onChange={(v) => setForm({ ...form, salesperson: v })}
              className="mt-1.5 w-full"
            >
              {salespeople.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </Select>
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className="block text-sm font-semibold text-slate-700">
              Due date
              <input
                type="date"
                required
                value={form.due}
                onChange={(e) => setForm({ ...form, due: e.target.value })}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal"
              />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Priority
              <Select
                value={form.priority}
                onChange={(v) => setForm({ ...form, priority: v as any })}
                className="mt-1.5 w-full"
              >
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </Select>
            </label>
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-slate-100 p-5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
            {initial?.id ? "Save changes" : "Add follow-up"}
          </button>
        </div>
      </form>
    </div>
  );
}

function FollowUps({
  items,
  setItems,
  openModal,
  notify,
}: {
  items: FollowUp[];
  setItems: (x: FollowUp[]) => void;
  openModal: (x?: Partial<FollowUp>) => void;
  notify: (s: string) => void;
}) {
  const [tab, setTab] = useState("All"),
    [search, setSearch] = useState(""),
    [person, setPerson] = useState("All");
  const filtered = items.filter(
    (x) =>
      (tab === "All" || x.status === tab) &&
      x.customer.toLowerCase().includes(search.toLowerCase()) &&
      (person === "All" || x.salesperson === person),
  );
  const complete = (x: FollowUp) => {
    setItems(items.map((i) => (i.id === x.id ? { ...i, status: "Completed" } : i)));
    notify(`${x.customer}'s follow-up completed`);
  };
  const remove = (x: FollowUp) => {
    if (window.confirm(`Delete the follow-up for ${x.customer}?`)) {
      setItems(items.filter((i) => i.id !== x.id));
      notify("Follow-up deleted");
    }
  };
  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex gap-1 rounded-lg border border-slate-200 bg-white p-1">
          {["All", "Pending", "Overdue", "Completed"].map((x) => (
            <button
              key={x}
              onClick={() => setTab(x)}
              className={`rounded-md px-3 py-1.5 text-sm font-semibold transition ${tab === x ? "bg-slate-900 text-white" : "text-slate-500 hover:bg-slate-50"}`}
            >
              {x}
              <span className="ml-1.5 text-[10px] opacity-70">
                {x === "All" ? items.length : items.filter((i) => i.status === x).length}
              </span>
            </button>
          ))}
        </div>
        <button
          onClick={() => openModal()}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Add follow-up
        </button>
      </div>
      <Card className="rounded-xl p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_240px]">
          <SearchBox value={search} onChange={setSearch} placeholder="Search customer" />
          <Select value={person} onChange={setPerson}>
            <option>All</option>
            {salespeople.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </Select>
        </div>
      </Card>
      <div className="space-y-3">
        {filtered.map((x) => (
          <Card key={x.id} className="rounded-xl p-4">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div className="flex min-w-0 items-start gap-3">
                <button
                  onClick={() => x.status !== "Completed" && complete(x)}
                  title={x.status === "Completed" ? "Completed" : "Mark completed"}
                  className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border ${x.status === "Completed" ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300 text-transparent hover:border-blue-500 hover:text-blue-500"}`}
                >
                  <Check className="h-3.5 w-3.5" />
                </button>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3
                      className={`font-semibold ${x.status === "Completed" ? "text-slate-400 line-through" : "text-slate-800"}`}
                    >
                      {x.action}
                    </h3>
                    <Badge>{x.priority}</Badge>
                    <Badge>{x.status}</Badge>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <UserRound className="h-3.5 w-3.5" />
                      {x.customer}
                    </span>
                    <span>{x.salesperson}</span>
                    {x.callId && <span className="font-medium text-blue-600">{x.callId}</span>}
                    <span className="flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {fmtDate(x.due)}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex gap-1 self-end lg:self-center">
                <button
                  onClick={() => openModal(x)}
                  title="Edit follow-up"
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => remove(x)}
                  title="Delete follow-up"
                  className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </Card>
        ))}
        {!filtered.length && (
          <Card className="rounded-xl">
            <Empty title="No follow-ups here" body="Add a task or adjust your filters." />
          </Card>
        )}
      </div>
    </div>
  );
}

function TeamMonitoring({ onCall }: { onCall: (c: Call) => void }) {
  const [selected, setSelected] = useState<(typeof teamData)[0] | null>(null);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="rounded-xl p-4">
          <p className="text-xs font-semibold text-slate-500">Team calls</p>
          <p className="mt-2 text-2xl font-bold">248</p>
          <p className="mt-1 text-xs text-emerald-600">↑ 12.4% vs previous period</p>
        </Card>
        <Card className="rounded-xl p-4">
          <p className="text-xs font-semibold text-slate-500">Avg. quality indicator</p>
          <p className="mt-2 text-2xl font-bold">85.0</p>
          <p className="mt-1 text-xs text-slate-400">Conversation review signal</p>
        </Card>
        <Card className="rounded-xl p-4">
          <p className="text-xs font-semibold text-slate-500">Follow-up completion</p>
          <p className="mt-2 text-2xl font-bold">78%</p>
          <p className="mt-1 text-xs text-emerald-600">↑ 6.8% this period</p>
        </Card>
      </div>
      <Card className="rounded-xl">
        <SectionHeader
          title="Sales team monitoring"
          subtitle="Call-based indicators for manager review — not employee performance ratings"
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3">Salesperson</th>
                <th className="px-4 py-3">Total calls</th>
                <th className="px-4 py-3">Answered</th>
                <th className="px-4 py-3">Avg duration</th>
                <th className="px-4 py-3">High-interest leads</th>
                <th className="px-4 py-3">Follow-ups pending</th>
                <th className="px-4 py-3">Quality indicator</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {teamData.map((x) => (
                <tr
                  key={x.name}
                  onClick={() => setSelected(x)}
                  className="cursor-pointer border-b border-slate-100 text-sm hover:bg-blue-50/40"
                >
                  <td className="px-5 py-4">
                    <span className="flex items-center gap-3">
                      <Avatar name={x.name} />
                      <span className="font-semibold">{x.name}</span>
                    </span>
                  </td>
                  <td className="px-4 py-4">{x.calls}</td>
                  <td className="px-4 py-4">{x.answered}</td>
                  <td className="px-4 py-4">{x.avg}</td>
                  <td className="px-4 py-4 font-semibold text-blue-600">{x.high}</td>
                  <td className="px-4 py-4">{x.pending}</td>
                  <td className="px-4 py-4">
                    <span className="flex items-center gap-3">
                      <span className="h-1.5 w-20 rounded-full bg-slate-100">
                        <i
                          className="block h-full rounded-full bg-blue-500"
                          style={{ width: `${x.quality}%` }}
                        />
                      </span>
                      <b>{x.quality}</b>
                    </span>
                  </td>
                  <td className="px-4">
                    <ChevronRight className="h-4 w-4 text-slate-300" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/30"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <aside className="absolute right-0 top-0 h-full w-full max-w-xl overflow-auto bg-[#f8fafc] p-5 shadow-2xl scrollbar-thin">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar name={selected.name} size="lg" />
                <div>
                  <h2 className="font-bold">{selected.name}</h2>
                  <p className="text-xs text-slate-500">Conversation monitoring details</p>
                </div>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              {[
                ["Total calls", selected.calls],
                ["Answered", selected.answered],
                ["High-interest", selected.high],
                ["Follow-ups", selected.pending],
              ].map(([l, v]) => (
                <Card key={l} className="rounded-lg p-3">
                  <p className="text-xs text-slate-500">{l}</p>
                  <p className="mt-1 text-xl font-bold">{v}</p>
                </Card>
              ))}
            </div>
            <Card className="mt-4 rounded-xl p-5">
              <h3 className="text-sm font-bold">AI call quality indicators</h3>
              <div className="mt-4 space-y-4">
                {[
                  ["Discovery depth", selected.quality],
                  ["Clear next steps", selected.quality - 5],
                  ["Customer engagement", selected.quality + 2],
                ].map(([l, v]: any) => (
                  <div key={l}>
                    <div className="mb-1.5 flex justify-between text-xs text-slate-500">
                      <span>{l}</span>
                      <b className="text-slate-700">{v}</b>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-blue-500" style={{ width: `${v}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-500">
                Indicators summarize sampled calls and support manager review. They are not a
                definitive measure of employee performance.
              </p>
            </Card>
            <Card className="mt-4 rounded-xl">
              <SectionHeader title="Recent calls" subtitle={`Handled by ${selected.name}`} />
              <div className="divide-y divide-slate-100">
                {calls
                  .filter((c) => c.salesperson === selected.name)
                  .slice(0, 4)
                  .map((c) => (
                    <button
                      key={c.id}
                      onClick={() => onCall(c)}
                      className="flex w-full items-center gap-3 p-4 text-left hover:bg-slate-50"
                    >
                      <Avatar name={c.customer} size="sm" />
                      <span className="flex-1">
                        <span className="block text-sm font-semibold">{c.customer}</span>
                        <span className="text-xs text-slate-400">
                          {fmtDate(c.date)} · {c.duration}
                        </span>
                      </span>
                      <Badge>{c.interest}</Badge>
                      <ChevronRight className="h-4 w-4 text-slate-300" />
                    </button>
                  ))}
              </div>
            </Card>
          </aside>
        </div>
      )}
    </div>
  );
}

function App() {
  const [page, setPage] = useState<Page>("overview"),
    [selectedCall, setSelectedCall] = useState<Call | null>(null),
    [sidebar, setSidebar] = useState(false),
    [notifications, setNotifications] = useState(false),
    [profile, setProfile] = useState(false),
    [loading, setLoading] = useState(true);
  const [followUps, setFollowUpsState] = useState<FollowUp[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("sales-followups-v2") || "null") || initialFollowUps;
    } catch {
      return initialFollowUps;
    }
  });
  const [reviewed, setReviewed] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("sales-reviewed") || "[]");
    } catch {
      return [];
    }
  });
  const [modal, setModal] = useState<Partial<FollowUp> | null | undefined>(undefined),
    [toasts, setToasts] = useState<Toast[]>([]);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 450);
    return () => clearTimeout(t);
  }, []);
  const notify = (text: string) => {
    const id = Date.now();
    setToasts((x) => [...x, { id, text }]);
    setTimeout(() => setToasts((x) => x.filter((t) => t.id !== id)), 2800);
  };
  const setFollowUps = (x: FollowUp[]) => {
    setFollowUpsState(x);
    localStorage.setItem("sales-followups-v2", JSON.stringify(x));
  };
  const markReviewed = () => {
    if (!selectedCall) return;
    const next = [...new Set([...reviewed, selectedCall.id])];
    setReviewed(next);
    localStorage.setItem("sales-reviewed", JSON.stringify(next));
    notify("Call marked as reviewed");
  };
  const saveFollow = (item: FollowUp) => {
    const exists = followUps.some((x) => x.id === item.id);
    setFollowUps(
      exists ? followUps.map((x) => (x.id === item.id ? item : x)) : [item, ...followUps],
    );
    setModal(undefined);
    notify(exists ? "Follow-up updated" : "Follow-up created");
  };
  const openFromCall = (c: Call) =>
    setModal({
      customer: c.customer,
      salesperson: c.salesperson,
      callId: c.id,
      action: c.nextAction,
      priority: c.interest === "High" ? "High" : "Medium",
    });
  const navigate = (p: Page) => {
    setPage(p);
    setSelectedCall(null);
    setSidebar(false);
  };
  const title = selectedCall ? "Call Analysis" : navItems.find((x) => x.id === page)?.label;
  if (loading)
    return (
      <div className="grid min-h-screen place-items-center bg-[#f5f7fb]">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
          <p className="mt-3 text-sm font-medium text-slate-500">Loading demo workspace…</p>
        </div>
      </div>
    );
  return (
    <div className="min-h-screen">
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-[#0d1728] p-3 text-white transition-transform lg:translate-x-0 ${sidebar ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex h-16 items-center gap-3 px-3">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-600">
            <Activity className="h-5 w-5" />
          </span>
          <div>
            <p className="font-bold tracking-tight">SignalDesk</p>
            <p className="text-[10px] font-medium uppercase tracking-[.16em] text-slate-400">
              Sales Intelligence
            </p>
          </div>
          <button onClick={() => setSidebar(false)} className="ml-auto p-2 lg:hidden">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mx-3 mb-6 mt-2 flex items-center gap-2 rounded-md border border-blue-400/20 bg-blue-500/10 px-2.5 py-2 text-[10px] font-bold uppercase tracking-[.16em] text-blue-300">
          <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
          Demo data
        </div>
        <nav className="space-y-1">
          {navItems.map((x) => (
            <button
              key={x.id}
              onClick={() => navigate(x.id)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${page === x.id && !selectedCall ? "bg-blue-600 text-white shadow-lg shadow-blue-950/20" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}
            >
              <x.icon className="h-[18px] w-[18px]" />
              {x.label}
              {x.id === "followups" && (
                <span className="ml-auto rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] text-amber-300">
                  {followUps.filter((f) => f.status !== "Completed").length}
                </span>
              )}
            </button>
          ))}
        </nav>
        <div className="mt-auto">
          <button
            onClick={() => notify("Settings are not configurable in this demo")}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 hover:bg-white/5 hover:text-white"
          >
            <Settings className="h-[18px] w-[18px]" />
            Settings
          </button>
          <div className="mt-3 flex items-center gap-3 border-t border-white/10 px-3 pt-4">
            <Avatar name="Sales Manager" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">Sales Manager</p>
              <p className="text-xs text-slate-500">Manager</p>
            </div>
            <MoreHorizontal className="ml-auto h-4 w-4 text-slate-500" />
          </div>
        </div>
      </aside>
      {sidebar && (
        <button
          className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden"
          onClick={() => setSidebar(false)}
        />
      )}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur md:px-6">
          <button
            onClick={() => setSidebar(true)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold text-slate-900">{title}</h1>
            <p className="hidden text-xs text-slate-400 sm:block">
              {selectedCall ? "AI-powered conversation review" : "Sales call monitoring workspace"}
            </p>
          </div>
          <div className="ml-auto hidden w-64 md:block">
            <SearchBox
              value=""
              onChange={(v) => {
                if (v) {
                  setPage("calls");
                }
              }}
              placeholder="Search workspace"
            />
          </div>
          <button
            onClick={() => notify(`Dashboard is filtered to today, ${fmtDate(dateForOffset(0))}`)}
            className="hidden h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 hover:bg-slate-50 sm:flex"
          >
            <CalendarDays className="h-4 w-4" />
            Today · {fmtDate(dateForOffset(0))}
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
          <div className="relative">
            <button
              onClick={() => {
                setNotifications(!notifications);
                setProfile(false);
              }}
              className="relative rounded-lg p-2.5 text-slate-500 hover:bg-slate-100"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-rose-500" />
            </button>
            {notifications && (
              <Card className="absolute right-0 top-12 w-80 rounded-xl p-2 shadow-xl">
                <p className="px-3 py-2 text-sm font-bold">Notifications</p>
                {[
                  "Liam O’Connor callback is overdue",
                  "Maya Chen was marked high interest",
                  "2 call analyses need review",
                ].map((x, i) => (
                  <button
                    key={x}
                    onClick={() => {
                      setNotifications(false);
                      navigate(i === 0 ? "followups" : "insights");
                    }}
                    className="flex w-full gap-3 rounded-lg p-3 text-left hover:bg-slate-50"
                  >
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-500" />
                    <span>
                      <span className="block text-sm text-slate-700">{x}</span>
                      <span className="text-xs text-slate-400">{i + 1}h ago</span>
                    </span>
                  </button>
                ))}
              </Card>
            )}
          </div>
          <div className="relative">
            <button
              onClick={() => {
                setProfile(!profile);
                setNotifications(false);
              }}
              className="rounded-full ring-2 ring-transparent hover:ring-blue-100"
            >
              <Avatar name="Sales Manager" />
            </button>
            {profile && (
              <Card className="absolute right-0 top-12 w-56 rounded-xl p-2 shadow-xl">
                <div className="border-b border-slate-100 p-3">
                  <p className="text-sm font-semibold">Sales Manager</p>
                  <p className="text-xs text-slate-400">manager@demo.example</p>
                </div>
                <button
                  onClick={() => {
                    setProfile(false);
                    notify("Profile preferences are demo-only");
                  }}
                  className="mt-1 flex w-full items-center gap-2 rounded-lg p-2.5 text-sm text-slate-600 hover:bg-slate-50"
                >
                  <UserRound className="h-4 w-4" />
                  Profile preferences
                </button>
                <button
                  onClick={() => {
                    setProfile(false);
                    notify("You remain signed in to the demo");
                  }}
                  className="flex w-full items-center gap-2 rounded-lg p-2.5 text-sm text-slate-600 hover:bg-slate-50"
                >
                  <Settings className="h-4 w-4" />
                  Account settings
                </button>
              </Card>
            )}
          </div>
        </header>
        <main className="mx-auto max-w-[1600px] p-4 md:p-6">
          {selectedCall ? (
            <CallDetail
              call={selectedCall}
              onBack={() => setSelectedCall(null)}
              reviewed={reviewed.includes(selectedCall.id)}
              setReviewed={markReviewed}
              onCreate={openFromCall}
              notify={notify}
            />
          ) : page === "overview" ? (
            <Overview onCall={setSelectedCall} go={navigate} />
          ) : page === "calls" ? (
            <CallHistory onCall={setSelectedCall} />
          ) : page === "insights" ? (
            <AIInsights onCall={setSelectedCall} />
          ) : page === "followups" ? (
            <FollowUps
              items={followUps}
              setItems={setFollowUps}
              openModal={(x) => setModal(x || {})}
              notify={notify}
            />
          ) : (
            <TeamMonitoring onCall={setSelectedCall} />
          )}
        </main>
      </div>
      {modal !== undefined && (
        <FollowUpModal
          initial={modal || undefined}
          onSave={saveFollow}
          onClose={() => setModal(undefined)}
        />
      )}
      <div className="fixed bottom-5 right-5 z-[60] space-y-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
