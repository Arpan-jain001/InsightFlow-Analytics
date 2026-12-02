import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ShieldAlert, ShieldCheck, Activity, Lightbulb } from "lucide-react";
import { RobotFace } from "../ChatBot";
import { CountUp } from "../ui/motion";

const TIPS = [
  "Your workspace role decides what you can see. Viewers get read-only dashboards.",
  "Click any notification to mark it read, or use Mark All Read in your inbox.",
  "Need to track your own site? Register an organization account instead.",
  "Ask Flo (bottom right) if you are unsure what a role or a metric means.",
];

/* ───────── USER: friendly mint hero with floating shapes + waving robot ───────── */
export const UserHero = ({ name = "there", workspaces = 0, projects = 0, unread = 0, roles = [] }) => {
  const [tip, setTip] = useState(0);
  useEffect(() => { const t = setInterval(() => setTip((v) => (v + 1) % TIPS.length), 5200); return () => clearInterval(t); }, []);
  const counts = roles.reduce((a, r) => ({ ...a, [r]: (a[r] || 0) + 1 }), {});
  const h = new Date().getHours(), hello = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  return (
    <motion.section initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative mb-8 overflow-hidden rounded-[32px] bg-gradient-to-br from-[#0fa594] via-[#13b5a2] to-[#3b9cf5] p-7 text-white shadow-[0_40px_80px_-36px_rgba(15,165,148,.8)] sm:p-9">
      {[["-left-10 -top-12 h-44 w-44", 7], ["right-1/3 -bottom-16 h-52 w-52", 9], ["right-10 top-6 h-24 w-24", 6]].map(([c, d], i) => (
        <motion.span key={i} className={`absolute rounded-full bg-white/10 ${c}`} animate={{ y: [0, -16, 0], x: [0, 10, 0] }} transition={{ duration: d, repeat: Infinity, ease: "easeInOut", delay: i }} />
      ))}
      <div className="relative grid items-center gap-6 md:grid-cols-[1fr_auto]">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3.5 py-1.5 text-[12.5px] font-bold">
            <motion.span animate={{ rotate: [0, 18, -8, 18, 0] }} transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 1.5 }} className="inline-block origin-bottom-right">👋</motion.span>{hello}
          </span>
          <h1 className="mt-4 text-[34px] font-extrabold leading-[1.08] tracking-tight sm:text-[46px]">Hi {name}, welcome back!</h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-white/90">
            You are in <b>{workspaces}</b> {workspaces === 1 ? "workspace" : "workspaces"} with <b>{projects}</b> {projects === 1 ? "project" : "projects"}{unread > 0 ? <> and <b>{unread}</b> unread {unread === 1 ? "notification" : "notifications"}</> : ""}.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {Object.entries(counts).map(([r, n]) => <span key={r} className="rounded-full bg-white px-3 py-1 text-[12px] font-extrabold text-[#0b7f72]">{r} in {n}</span>)}
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/dashboard/workspaces" className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-[13.5px] font-bold text-[#0b7f72] shadow-lg transition hover:-translate-y-0.5">My workspaces<ArrowUpRight className="h-4 w-4" /></Link>
            <Link to="/dashboard/notifications" className="inline-flex items-center gap-2 rounded-full border border-white/50 px-5 py-3 text-[13.5px] font-bold text-white transition hover:bg-white/15">Open inbox{unread > 0 && <span className="rounded-full bg-white px-2 text-[11px] text-[#0b7f72]">{unread}</span>}</Link>
          </div>
          <div className="mt-6 flex items-start gap-3 rounded-2xl bg-white/15 p-4">
            <Lightbulb className="mt-0.5 h-5 w-5 shrink-0" />
            <AnimatePresence mode="wait"><motion.p key={tip} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="text-[13.5px] font-medium leading-relaxed">{TIPS[tip]}</motion.p></AnimatePresence>
          </div>
        </div>
        <motion.div animate={{ y: [0, -12, 0], rotate: [-2, 2, -2] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} className="mx-auto hidden md:block">
          <div className="relative grid h-44 w-44 place-items-center rounded-[44px] bg-white p-7 shadow-[0_30px_60px_-24px_rgba(11,127,114,.9)]"><RobotFace className="h-full w-full" />
            <motion.span className="absolute -right-3 -top-3 grid h-10 w-10 place-items-center rounded-full bg-[#ffe27a] text-[18px] shadow-lg" animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 2, repeat: Infinity }}>✨</motion.span></div>
        </motion.div>
      </div>
    </motion.section>
  );
};

/* ───────── ADMIN: dark control-room hero with radar + live clock ───────── */
export const AdminHero = ({ users = 0, workspaces = 0, pending = 0, notifications = 0 }) => {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  const stats = [["Users", users], ["Workspaces", workspaces], ["Broadcasts", notifications]];
  return (
    <motion.section initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative mb-8 overflow-hidden rounded-[32px] bg-[#16132e] p-7 text-white shadow-[0_40px_90px_-40px_rgba(22,19,46,.95)] sm:p-9">
      <span className="absolute inset-0 opacity-[0.12]" style={{ backgroundImage: "linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)", backgroundSize: "44px 44px", maskImage: "radial-gradient(ellipse at 80% 40%,#000 10%,transparent 70%)", WebkitMaskImage: "radial-gradient(ellipse at 80% 40%,#000 10%,transparent 70%)" }} />
      <div className="relative grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#2bb89a]/15 px-3.5 py-1.5 text-[12.5px] font-bold text-[#6fe3c6]"><span className="h-2 w-2 animate-pulse rounded-full bg-[#2bb89a]" />All systems operational</span>
            <span className="rounded-full bg-white/10 px-3.5 py-1.5 font-mono text-[12.5px] font-bold text-white/80">{now.toLocaleTimeString("en-GB")}</span>
          </div>
          <h1 className="mt-4 text-[34px] font-extrabold leading-[1.06] tracking-tight sm:text-[46px]">Control room</h1>
          <p className="mt-2 max-w-lg text-[15px] leading-relaxed text-white/65">Everything happening across InsightFlow, in one place. {now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}.</p>
          <div className="mt-6 grid max-w-lg grid-cols-3 gap-3">
            {stats.map(([l, v], i) => (
              <motion.div key={l} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.08 }} className="rounded-2xl bg-white/[0.07] p-4 ring-1 ring-white/10">
                <p className="text-[12px] font-semibold text-white/55">{l}</p><p className="mt-1 text-[28px] font-extrabold leading-none"><CountUp to={Number(v) || 0} /></p>
              </motion.div>
            ))}
          </div>
          <div className="mt-5">
            {pending > 0 ? (
              <Link to="/admin-dashboard/verifications" className="group inline-flex items-center gap-3 rounded-2xl bg-[#e8912d] px-5 py-3 text-[13.5px] font-bold text-white shadow-[0_16px_34px_-14px_#e8912d] transition hover:-translate-y-0.5">
                <motion.span animate={{ scale: [1, 1.25, 1] }} transition={{ duration: 1.4, repeat: Infinity }}><ShieldAlert className="h-5 w-5" /></motion.span>
                {pending} organizer {pending === 1 ? "account is" : "accounts are"} waiting for review<ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </Link>
            ) : (
              <span className="inline-flex items-center gap-2 rounded-2xl bg-white/[0.07] px-5 py-3 text-[13.5px] font-bold text-white/80 ring-1 ring-white/10"><ShieldCheck className="h-5 w-5 text-[#6fe3c6]" />No verification backlog</span>
            )}
          </div>
        </div>
        {/* radar */}
        <div className="relative mx-auto hidden aspect-square w-full max-w-[300px] lg:block">
          {[1, 0.74, 0.48].map((s, i) => <span key={i} className="absolute left-1/2 top-1/2 rounded-full border border-white/15" style={{ width: `${s * 100}%`, height: `${s * 100}%`, transform: "translate(-50%,-50%)" }} />)}
          {[0, 1, 2].map((i) => <motion.span key={i} className="absolute left-1/2 top-1/2 rounded-full border border-[#7b6cff]" style={{ width: "100%", height: "100%", translateX: "-50%", translateY: "-50%" }} initial={{ scale: 0.1, opacity: 0.8 }} animate={{ scale: 1, opacity: 0 }} transition={{ duration: 3.6, repeat: Infinity, delay: i * 1.2, ease: "easeOut" }} />)}
          <motion.span className="absolute inset-0 rounded-full" style={{ background: "conic-gradient(from 0deg, transparent 0deg, rgba(123,108,255,.55) 60deg, transparent 61deg)" }} animate={{ rotate: 360 }} transition={{ duration: 5, repeat: Infinity, ease: "linear" }} />
          <span className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl bg-gradient-to-br from-[#7b6cff] to-[#4b3fd6] shadow-[0_0_40px_#7b6cff99]"><ShieldCheck className="h-8 w-8" /></span>
          {[[22, 30], [70, 24], [76, 68], [28, 74]].map(([l, t], i) => <motion.span key={i} className="absolute h-2.5 w-2.5 rounded-full bg-[#6fe3c6]" style={{ left: `${l}%`, top: `${t}%` }} animate={{ opacity: [0.2, 1, 0.2], scale: [1, 1.5, 1] }} transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.6 }} />)}
        </div>
      </div>
    </motion.section>
  );
};
