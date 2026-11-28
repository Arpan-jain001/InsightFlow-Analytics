import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Check, ArrowUpRight } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";
import { CountUp } from "../../components/ui/motion";

const TONES = {
  coral: { c: "#f67963", soft: "#fff1ee" }, indigo: { c: "#5a4fc4", soft: "#efedff" }, mint: { c: "#2bb89a", soft: "#e2fbf5" }, amber: { c: "#e8912d", soft: "#fff3e0" },
};

/* KPI card: icon bubble top-right, big number, delta + sparkline (like the reference dashboard) */
export const KpiCard = ({ icon: Icon, label, value = 0, suffix = "", foot, tone = "coral", spark = [], delay = 0, to }) => {
  const t = TONES[tone]; const data = spark.length > 1 ? spark : [{ v: 2 }, { v: 3 }, { v: 2.4 }, { v: 3.4 }, { v: 3 }, { v: 4 }];
  const Wrap = to ? Link : "div";
  return (
    <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.55, ease: [0.22, 1, 0.36, 1] }} whileHover={{ y: -4 }}
      className="group relative min-h-[200px] overflow-hidden rounded-[26px] border border-[#ececf3] bg-white p-5 shadow-[0_18px_50px_-26px_rgba(22,19,46,.28)] transition-shadow hover:shadow-[0_30px_70px_-28px_rgba(22,19,46,.38)]">
      <Wrap {...(to ? { to } : {})} className="block h-full">
        <div className="flex items-start justify-between">
          <p className="text-[14px] font-semibold text-[#4b4b66]">{label}</p>
          <span className="grid h-11 w-11 place-items-center rounded-full transition-transform duration-500 group-hover:rotate-[12deg] group-hover:scale-110" style={{ background: t.soft, color: t.c, boxShadow: `0 10px 24px -10px ${t.c}` }}><Icon className="h-5 w-5" /></span>
        </div>
        <p className="mt-3 text-[34px] font-extrabold leading-none tracking-tight text-[#16132e]"><CountUp to={Number(value) || 0} />{suffix && <span className="ml-1.5 text-[16px] font-bold text-[#64647d]">{suffix}</span>}</p>
        <p className="mt-2 max-w-[70%] text-[12.5px] font-medium leading-snug text-[#64647d]">{foot}</p>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] opacity-95">
          <ResponsiveContainer width="100%" height="100%"><AreaChart data={data} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
            <defs><linearGradient id={`sp-${tone}-${label.length}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={t.c} stopOpacity=".28" /><stop offset="1" stopColor={t.c} stopOpacity="0" /></linearGradient></defs>
            <Area type="monotone" dataKey="v" stroke={t.c} strokeWidth={2.2} fill={`url(#sp-${tone}-${label.length})`} isAnimationActive />
          </AreaChart></ResponsiveContainer>
        </div>
      </Wrap>
    </motion.div>
  );
};

/* Semicircle gauge made of ticks (like "Sales overview" in the reference) */
export const TickGauge = ({ pct = 0, label = "Setup complete", size = 300 }) => {
  const N = 64, cx = 150, cy = 150, r1 = 96, r2 = 132;
  const lerp = (a, b, t) => Math.round(a + (b - a) * t);
  const col = (t) => `rgb(${lerp(43, 246, t)},${lerp(184, 121, t)},${lerp(154, 99, t)})`; // mint -> coral
  return (
    <div className="relative mx-auto" style={{ width: size, maxWidth: "100%" }}>
      <svg viewBox="0 0 300 170" className="w-full">
        {Array.from({ length: N }).map((_, i) => {
          const a = Math.PI + (i / (N - 1)) * Math.PI, on = i / (N - 1) <= pct / 100;
          const x1 = cx + Math.cos(a) * r1, y1 = cy + Math.sin(a) * r1, x2 = cx + Math.cos(a) * r2, y2 = cy + Math.sin(a) * r2;
          return <motion.line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={3.2} strokeLinecap="round" initial={{ opacity: 0, pathLength: 0 }} animate={{ opacity: 1, pathLength: 1 }} transition={{ delay: 0.2 + i * 0.012, duration: 0.4 }} stroke={on ? col(i / (N - 1)) : "#e9e8f1"} />;
        })}
      </svg>
      <div className="absolute inset-x-0 bottom-1 text-center"><p className="text-[40px] font-extrabold leading-none text-[#16132e]"><CountUp to={pct} suffix="%" /></p><p className="mt-1 text-[13px] font-semibold text-[#64647d]">{label}</p></div>
    </div>
  );
};

export const SetupCard = ({ steps }) => {
  const done = steps.filter((s) => s.done).length, pct = Math.round((done / steps.length) * 100);
  return (
    <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.55 }} className="rounded-[26px] border border-[#ececf3] bg-white p-6 shadow-[0_18px_50px_-26px_rgba(22,19,46,.28)]">
      <div className="mb-2 flex items-center justify-between"><p className="text-[16px] font-extrabold text-[#16132e]">Setup progress</p><span className="rounded-full bg-[#f4f3fa] px-3 py-1 text-[12.5px] font-bold text-[#4b4b66]">{done} of {steps.length}</span></div>
      <TickGauge pct={pct} label={pct === 100 ? "All set. You are live." : "Finish setup to unlock insights"} />
      <ul className="mt-5 space-y-2">
        {steps.map((s) => (
          <li key={s.label}>
            <Link to={s.to} className="group flex items-center gap-3 rounded-2xl px-3 py-2 transition hover:bg-[#f7f6fb]">
              <span className={`grid h-6 w-6 place-items-center rounded-full ${s.done ? "bg-[#2bb89a] text-white" : "border-2 border-[#dcdcea] text-transparent"}`}><Check className="h-3.5 w-3.5" strokeWidth={3} /></span>
              <span className={`flex-1 text-[13.5px] font-semibold ${s.done ? "text-[#64647d] line-through decoration-[#dcdcea]" : "text-[#16132e]"}`}>{s.label}</span>
              {!s.done && <ArrowUpRight className="h-4 w-4 text-[#c3c3d6] transition group-hover:text-[#f67963]" />}
            </Link>
          </li>
        ))}
      </ul>
    </motion.div>
  );
};

export const ActivityCard = ({ data = [], loading, emptyTo = "/organizer-dashboard/projects" }) => {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const rows = data.map((d, i) => { const dt = new Date(Date.now() - (data.length - 1 - i) * 86400000); return { d: days[dt.getDay()], v: d.v }; });
  return (
    <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.55 }} className="rounded-[26px] border border-[#ececf3] bg-white p-6 shadow-[0_18px_50px_-26px_rgba(22,19,46,.28)]">
      <div className="mb-4 flex items-center justify-between"><div><p className="text-[16px] font-extrabold text-[#16132e]">Active users</p><p className="text-[12.5px] text-[#64647d]">Last 7 days, first live project</p></div>
        <span className="flex items-center gap-2 rounded-full bg-[#f4f3fa] px-3 py-1.5 text-[12px] font-bold text-[#4b4b66]"><span className="h-2 w-2 animate-pulse rounded-full bg-[#2bb89a]" />Live</span></div>
      {rows.length > 1 ? (
        <div className="h-[250px]"><ResponsiveContainer width="100%" height="100%"><AreaChart data={rows} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs><linearGradient id="act" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#f67963" stopOpacity=".35" /><stop offset="1" stopColor="#f67963" stopOpacity="0" /></linearGradient></defs>
          <CartesianGrid stroke="#ececf3" vertical={false} /><XAxis dataKey="d" tick={{ fontSize: 12, fill: "#64647d" }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 12, fill: "#64647d" }} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip contentStyle={{ borderRadius: 16, border: "1px solid #ececf3", boxShadow: "0 20px 50px -20px rgba(22,19,46,.3)", fontSize: 12 }} />
          <Area type="monotone" dataKey="v" name="Users" stroke="#f67963" strokeWidth={3} fill="url(#act)" dot={{ r: 3, fill: "#fff", stroke: "#f67963", strokeWidth: 2 }} activeDot={{ r: 6 }} />
        </AreaChart></ResponsiveContainer></div>
      ) : (
        <div className="grid h-[250px] place-items-center rounded-2xl border border-dashed border-[#dcdcea] bg-[#f7f6fb] text-center">
          <div><p className="text-[15px] font-bold text-[#16132e]">{loading ? "Loading activity…" : "No activity yet"}</p><p className="mx-auto mt-1 max-w-xs text-[13px] text-[#64647d]">Add the SDK to your site and click Verify SDK. Your users will show up here.</p>
            <Link to={emptyTo} className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#16132e] px-5 py-2.5 text-[13px] font-bold text-white hover:bg-[#2b2850]">Go to projects<ArrowUpRight className="h-4 w-4" /></Link></div>
        </div>
      )}
    </motion.div>
  );
};

/* ───────── Flo: 3D robot with a context-aware tip ───────── */
import Robot3D from "../../components/Robot3D";
export const FloCard = ({ tip, sub, cta, ctaTo }) => (
  <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.55 }}
    className="relative mb-6 flex flex-col items-center gap-4 overflow-hidden rounded-[26px] border border-[#ececf3] bg-white p-5 shadow-[0_18px_50px_-26px_rgba(22,19,46,.28)] sm:flex-row sm:gap-8 sm:p-6">
    <span className="pointer-events-none absolute -left-10 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full bg-[#fff1ee]" />
    <div className="relative h-[190px] w-[190px] shrink-0"><Robot3D className="h-full w-full" /></div>
    <div className="relative flex-1 text-center sm:text-left">
      <span className="inline-flex items-center gap-2 rounded-full bg-[#fff1ee] px-3 py-1 text-[12px] font-bold text-[#e5604a]"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#f67963]" />Flo · your analytics buddy</span>
      <h3 className="mt-3 text-[22px] font-extrabold leading-snug text-[#16132e] sm:text-[26px]">{tip}</h3>
      {sub && <p className="mt-1.5 max-w-xl text-[14.5px] leading-relaxed text-[#4b4b66]">{sub}</p>}
      <div className="mt-4 flex flex-wrap justify-center gap-3 sm:justify-start">
        {cta && <Link to={ctaTo} className="inline-flex items-center gap-2 rounded-full bg-[#16132e] px-5 py-2.5 text-[13.5px] font-bold text-white transition hover:bg-[#2b2850]">{cta}<ArrowUpRight className="h-4 w-4" /></Link>}
        <button onClick={() => window.dispatchEvent(new Event("flo:open"))} className="inline-flex items-center gap-2 rounded-full border border-[#ececf3] bg-white px-5 py-2.5 text-[13.5px] font-bold text-[#16132e] transition hover:border-[#f67963]/60">Ask Flo</button>
      </div>
    </div>
  </motion.div>
);
