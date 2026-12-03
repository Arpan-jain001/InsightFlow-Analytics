// src/organizer/pages/OrgDashboard.jsx — Upgraded with AI + Analytics preview
import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2, FolderKanban, Users, Bell, ArrowRight,
  CheckCircle2, Clock, AlertCircle, Zap, BarChart3,
  TrendingUp, Activity, BrainCircuit, Sparkles,
  Terminal, ArrowUpRight, Target, Globe, MessageSquare
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip
} from "recharts";
import OrgLayout from "../components/OrgLayout";
import { KpiCard, SetupCard, ActivityCard, FloCard } from "../components/OrgWidgets";
import RefreshButton from "../../components/ui/RefreshButton";
import { useOrgApi } from "../hooks/useOrgApi";
import { useAuth } from "../../hooks/useAuth";
import { OrbitSpinner } from "../../components/ui/InsightLoader";

const BASE = import.meta.env.VITE_BACKEND_API_URL;
const authHdr = () => ({
  Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
  "Content-Type": "application/json",
});

/* ── Stat Card ── */
const StatCard = ({ icon: Icon, label, value, color, to, delay = 0, sub }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
    className="relative rounded-2xl border border-[#ececf3] bg-[#ffffff] p-5 overflow-hidden group hover:border-opacity-50 transition-all duration-300"
    style={{ boxShadow: "0 4px 24px #16132e18", borderColor: "#ececf3" }}
    onMouseEnter={e => e.currentTarget.style.borderColor = `${color}33`}
    onMouseLeave={e => e.currentTarget.style.borderColor = "#ececf3"}>
    <div className="absolute top-0 inset-x-0 h-[1.5px] opacity-60"
      style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }} />
    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
      style={{ background: `radial-gradient(circle at 80% 20%, ${color}0d 0%, transparent 60%)` }} />
    <div className="relative">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
        style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
        <Icon className="w-5 h-5" style={{ color }} />
      </div>
      <p className="text-2xl font-extrabold text-[#16132e] mb-0.5" style={{ fontFamily: "var(--font-display)" }}>
        {value ?? "—"}
      </p>
      {sub && <p className="text-[12px] mb-1" style={{ color: `${color}aa`, fontFamily: "var(--font-sans)" }}>{sub}</p>}
      <div className="flex items-center justify-between">
        <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>{label}</p>
        {to && (
          <Link to={to} className="text-[12.5px] text-[#64647d] hover:text-[#e5604a] transition-colors flex items-center gap-1"
            style={{ fontFamily: "var(--font-sans)" }}>
            View <ArrowRight className="w-3 h-3" />
          </Link>
        )}
      </div>
    </div>
  </motion.div>
);

/* ── Mini Sparkline ── */
const Sparkline = ({ data, color }) => (
  <ResponsiveContainer width="100%" height={40}>
    <AreaChart data={data} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
      <defs>
        <linearGradient id={`sg${color.replace("#","")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor={color} stopOpacity={0.3} />
          <stop offset="95%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.5}
        fill={`url(#sg${color.replace("#","")})`} dot={false} />
    </AreaChart>
  </ResponsiveContainer>
);

/* ── AI Terminal Widget ── */
const AiTerminalWidget = ({ projectId, projectName }) => {
  const [insight, setInsight] = useState(null);
  const [loading, setLoading] = useState(false);
  const [shown, setShown]     = useState(false);

  const load = async () => {
    if (!projectId || loading) return;
    setLoading(true); setShown(true);
    try {
      const from = new Date(Date.now() - 7 * 86400000).toISOString();
      const to   = new Date().toISOString();
      const res  = await fetch(`${BASE}/api/ai/insights`, {
        method: "POST", headers: authHdr(),
        body: JSON.stringify({ projectId, from, to, projectName }),
      });
      const data = await res.json();
      if (data.success) setInsight(data.data);
    } catch {}
    finally { setLoading(false); }
  };

  if (!shown) {
    return (
      <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
        onClick={load}
        className="w-full rounded-2xl border bg-[#ffffff] p-5 relative overflow-hidden text-left group"
        style={{ borderColor: "#7b72d420", boxShadow: "0 0 40px #7b72d406" }}>
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: "linear-gradient(135deg,#7b72d406 0%,transparent 60%)" }} />
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#7b72d415] border border-[#7b72d430] flex items-center justify-center">
            <BrainCircuit className="w-5 h-5 text-[#7b72d4]" />
          </div>
          <div className="flex-1">
            <p className="text-xs font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>
              AI Quick Insight
            </p>
            <p className="text-[12.5px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
              Click to analyze {projectName} with InsightFlow AI
            </p>
          </div>
          <Sparkles className="w-4 h-4 text-[#7b72d4] opacity-60 group-hover:opacity-100 transition-opacity" />
        </div>
      </motion.button>
    );
  }

  return (
    <div className="rounded-2xl border bg-[#ffffff] overflow-hidden"
      style={{ borderColor: "#7b72d420", boxShadow: "0 0 40px #7b72d406" }}>
      <div className="h-[2px]" style={{ background: "linear-gradient(90deg,#7b72d4,#e5484d,#3b2fa8)" }} />
      <div className="p-5">
        {loading ? (
          <div className="flex items-center gap-3">
            <OrbitSpinner size={44} />
            <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
              InsightFlow AI analyzing {projectName}...
            </p>
          </div>
        ) : insight ? (
          <div className="space-y-3">
            {/* Health */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-sm flex-shrink-0"
                style={{
                  background: `${insight.health_score >= 75 ? "#f67963" : insight.health_score >= 50 ? "#e8912d" : "#e5484d"}15`,
                  color: insight.health_score >= 75 ? "#f67963" : insight.health_score >= 50 ? "#e8912d" : "#e5484d",
                  fontFamily: "var(--font-display)"
                }}>
                {insight.health_score}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-extrabold text-[#16132e]">{insight.health_label}</p>
                <p className="text-[12.5px] text-[#64647d] line-clamp-2" style={{ fontFamily: "var(--font-sans)" }}>
                  {insight.summary}
                </p>
              </div>
            </div>
            {/* Top insight terminal card */}
            {insight.page_insights?.[0] && (
              <div className="rounded-xl border bg-[#f7f6fb] p-3 relative overflow-hidden"
                style={{ borderColor: "#e5484d18" }}>
                <div className="absolute inset-0 pointer-events-none"
                  style={{ background: "linear-gradient(135deg,#e5484d06 0%,transparent 50%)" }} />
                <div className="absolute -top-6 -right-6 w-20 h-20 rounded-full border animate-spin"
                  style={{ borderColor: "#e5484d10", animationDuration: "20s" }} />
                <div className="relative flex items-start gap-2">
                  <Terminal className="w-3.5 h-3.5 text-[#e5484d] flex-shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-[12px] text-[#e5484d] mb-1"
                      style={{ fontFamily: "var(--font-sans)" }}>
                      ai_insight → {(insight.page_insights[0].page || "/").slice(0, 20)} → {insight.page_insights[0].priority}
                    </p>
                    <p className="text-[12.5px] text-[#64647d] line-clamp-2"
                      style={{ fontFamily: "var(--font-sans)" }}>
                      {insight.page_insights[0].issue}
                    </p>
                  </div>
                </div>
              </div>
            )}
            {/* Top recommendation */}
            {insight.recommendations?.[0] && (
              <div className="flex items-start gap-2 p-2.5 rounded-xl bg-[#f6796308] border border-[#f6796320]">
                <Target className="w-3.5 h-3.5 text-[#e5604a] flex-shrink-0 mt-0.5" />
                <p className="text-[12.5px] text-[#4b4b66] line-clamp-2" style={{ fontFamily: "var(--font-sans)" }}>
                  {insight.recommendations[0].action}
                </p>
              </div>
            )}
            <Link to="/organizer-dashboard/analytics"
              className="flex items-center gap-1.5 text-[12.5px] text-[#7b72d4] text-[#5a4fc4] transition-colors"
              style={{ fontFamily: "var(--font-sans)" }}>
              <Sparkles className="w-3 h-3" /> View full AI insights →
            </Link>
          </div>
        ) : (
          <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
            Failed to load insights. <button onClick={load} className="text-[#7b72d4] underline">Retry</button>
          </p>
        )}
      </div>
    </div>
  );
};

/* ── Main OrgDashboard ── */
const OrgDashboard = () => {
  const { getMyWorkspaces, getProjects, getNotifications, loading } = useOrgApi();
  const { user } = useAuth();
  const [workspaces, setWorkspaces] = useState([]);
  const [projects, setProjects]     = useState([]);
  const [notifs, setNotifs]         = useState([]);
  const [analyticsPreview, setAnalyticsPreview] = useState(null);
  const [dauPreview, setDauPreview] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);

  const load = useCallback(async () => {
    try {
      const [ws, proj, n] = await Promise.all([
        getMyWorkspaces(), getProjects(), getNotifications()
      ]);
      const wsList = ws?.data || [];
      const pList  = proj?.data || [];
      setWorkspaces(wsList);
      setProjects(pList);
      setNotifs(n?.data || []);
      setLastUpdated(new Date());

      // Load analytics preview for first project
      const liveProject = pList.find((project) => project.sdkVerified);
      if (liveProject) {
        const pid = liveProject._id;
        const from = new Date(Date.now() - 7 * 86400000).toISOString();
        const to   = new Date().toISOString();
        try {
          const [ov, dau] = await Promise.all([
            fetch(`${BASE}/api/analytics/overview?projectId=${pid}&from=${from}&to=${to}`, { headers: authHdr() }).then(r => r.json()),
            fetch(`${BASE}/api/analytics/dau?projectId=${pid}&from=${from}&to=${to}`,      { headers: authHdr() }).then(r => r.json()),
          ]);
          setAnalyticsPreview(ov?.data);
          setDauPreview((dau?.data || []).map(d => ({ day: d._id, v: d.activeUsers || 0 })));
        } catch {}
      } else {
        setAnalyticsPreview(null);
        setDauPreview([]);
      }
    } catch {}
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const timer = setInterval(() => {
      load();
    }, 60000);

    return () => clearInterval(timer);
  }, [load]);

  const isVerified = user?.verificationStatus === "VERIFIED";
  const unread     = notifs.filter(n => !n.readBy?.includes(user?._id));
  const firstVerifiedProj = projects.find(p => p.sdkVerified);
  const weakestProject = [...projects]
    .filter((p) => typeof p.recentHealthScore === "number")
    .sort((a, b) => a.recentHealthScore - b.recentHealthScore)[0];
  const totalEvents = analyticsPreview?.totalEvents ?? 0;
  const uniqueUsers = analyticsPreview?.uniqueUsers ?? 0;
  const dauToday    = analyticsPreview?.dauToday ?? 0;

  return (
    <OrgLayout>
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-8">

        {/* Welcome + KPIs (light dashboard) */}
        <div className="mb-5 grid gap-5 lg:grid-cols-[1.25fr_1fr_1fr_1fr]">
          <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }} className="flex flex-col justify-center py-2 pr-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#ececf3] bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-[#4b4b66] shadow-sm">
                <span className="h-2 w-2 rounded-full bg-[#2bb89a]" />{new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })} · {new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
              </span>
              <RefreshButton onClick={load} loading={loading} label="Refresh" title={lastUpdated ? `Auto refresh every 60s. Last sync ${lastUpdated.toLocaleTimeString()}` : "Refresh"} className="!rounded-full !py-1.5" />
            </div>
            <h1 className="mt-4 text-[38px] font-extrabold leading-[1.05] tracking-tight text-[#16132e] sm:text-[44px]">Welcome back,<br />{user?.name?.split(" ")[0]}!</h1>
            <p className="mt-3 max-w-md text-[14.5px] leading-relaxed text-[#4b4b66]">Here is what is moving today: <b className="text-[#16132e]">{unread.length} unread</b> notifications across <b className="text-[#16132e]">{workspaces.length} {workspaces.length === 1 ? "workspace" : "workspaces"}</b> and <b className="text-[#16132e]">{projects.length} {projects.length === 1 ? "project" : "projects"}</b>.</p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link to="/organizer-dashboard/projects?new=1" className="inline-flex items-center gap-2 rounded-full bg-[#f67963] px-5 py-3 text-[13.5px] font-bold text-white shadow-[0_14px_30px_-12px_#f67963] transition hover:bg-[#e5604a] active:scale-95">+ New project</Link>
              <Link to="/organizer-dashboard/members" className="inline-flex items-center gap-2 rounded-full border border-[#ececf3] bg-white px-5 py-3 text-[13.5px] font-bold text-[#16132e] transition hover:border-[#f67963]/50">Invite member</Link>
            </div>
          </motion.div>
          <KpiCard icon={Activity} label="Events, last 7 days" value={totalEvents} foot="From your first live project" tone="coral" spark={dauPreview} delay={0.08} to="/organizer-dashboard/analytics" />
          <KpiCard icon={Users} label="Active users today" value={dauToday} foot={`${uniqueUsers} unique this week`} tone="indigo" spark={dauPreview} delay={0.16} to="/organizer-dashboard/analytics" />
          <KpiCard icon={FolderKanban} label="Projects live" value={projects.filter((p) => p.sdkVerified).length} suffix={`/ ${projects.length}`} foot={`${workspaces.length} ${workspaces.length === 1 ? "workspace" : "workspaces"}`} tone="mint" delay={0.24} to="/organizer-dashboard/projects" />
        </div>

        {/* Verification banner */}
        {!isVerified && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`mb-5 flex items-start gap-4 rounded-[22px] border p-5 ${user?.verificationStatus === "REJECTED" ? "border-[#e5484d]/25 bg-[#fff1f1]" : "border-[#e8912d]/25 bg-[#fff6e8]"}`}>
            {user?.verificationStatus === "REJECTED" ? <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#e5484d]" /> : <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#e8912d]" />}
            <div><p className={`text-[15px] font-extrabold ${user?.verificationStatus === "REJECTED" ? "text-[#e5484d]" : "text-[#b86a12]"}`}>{user?.verificationStatus === "REJECTED" ? "Verification rejected" : "Verification pending"}</p>
              <p className="mt-0.5 text-[13.5px] text-[#4b4b66]">{user?.verificationStatus === "REJECTED" ? "Your organization verification was rejected. Contact the platform team for details." : "Your organization is under review. Creating workspaces and projects needs approval."}</p></div>
          </motion.div>
        )}

        <div className="mb-6 grid gap-5 lg:grid-cols-[1.7fr_1fr]">
          <ActivityCard data={dauPreview} loading={loading} />
          <SetupCard steps={[
            { label: "Organization verified", done: isVerified, to: "/organizer-dashboard/settings" },
            { label: "Create a workspace", done: workspaces.length > 0, to: "/organizer-dashboard/workspaces?new=1" },
            { label: "Add a project", done: projects.length > 0, to: "/organizer-dashboard/projects?new=1" },
            { label: "Verify your SDK", done: projects.some((p) => p.sdkVerified), to: "/organizer-dashboard/projects" },
          ]} />
        </div>

        <FloCard
          tip={!isVerified ? "Your organization is waiting for approval." : workspaces.length === 0 ? "Let us start with your first workspace." : projects.length === 0 ? "Next, add a project to get your API key." : !projects.some((p) => p.sdkVerified) ? "Add the script to your site, then verify it." : "You are live. See what the AI found today."}
          sub={!isVerified ? "I will keep an eye on it. Once the platform team approves you, workspaces and projects unlock." : workspaces.length === 0 ? "A workspace is your company or team space. Everything else lives inside it." : projects.length === 0 ? "A project is one website or app. You will get a one-time API key and a ready-to-use script." : !projects.some((p) => p.sdkVerified) ? "Pick your stack in the SDK guide, paste the script, deploy, then click Verify SDK." : "Open AI Insights for plain-language findings, or the Predictions tab to see who is likely to come back."}
          cta={!isVerified ? "Open settings" : workspaces.length === 0 ? "Create workspace" : projects.length === 0 ? "Add project" : !projects.some((p) => p.sdkVerified) ? "Open projects" : "Open AI Insights"}
          ctaTo={!isVerified ? "/organizer-dashboard/settings" : workspaces.length === 0 ? "/organizer-dashboard/workspaces?new=1" : projects.length === 0 ? "/organizer-dashboard/projects?new=1" : !projects.some((p) => p.sdkVerified) ? "/organizer-dashboard/projects" : "/organizer-dashboard/analytics?tab=ai"} />

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

          {/* Workspaces */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="rounded-2xl border border-[#ececf3] bg-[#ffffff] overflow-hidden"
            style={{ boxShadow: "0 4px 24px #16132e18" }}>
            <div className="h-[1.5px]" style={{ background: "linear-gradient(90deg,#f67963,transparent)" }} />
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#ececf3]">
              <div>
                <p className="text-[12.5px] text-[#e5604a] mb-0.5"
                  style={{ fontFamily: "var(--font-sans)" }}>My</p>
                <h2 className="text-sm font-extrabold text-[#16132e]"
                  style={{ fontFamily: "var(--font-display)" }}>Workspaces</h2>
              </div>
              <Link to="/organizer-dashboard/workspaces"
                className="flex items-center gap-1 text-[12.5px] text-[#64647d] hover:text-[#e5604a] transition-colors"
                style={{ fontFamily: "var(--font-sans)" }}>
                View all <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="p-3">
              {loading && workspaces.length === 0 ? (
                <div className="flex justify-center py-8">
                  <OrbitSpinner size={44} />
                </div>
              ) : workspaces.length === 0 ? (
                <div className="text-center py-8">
                  <Building2 className="w-8 h-8 text-[#8d8da6] mx-auto mb-2" />
                  <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                    {isVerified ? "No workspaces yet" : "Requires verification"}
                  </p>
                  {isVerified && (
                    <Link to="/organizer-dashboard/workspaces"
                      className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#f67963] text-white text-[12px] font-bold"
                      style={{ fontFamily: "var(--font-sans)" }}>
                      <Zap className="w-3 h-3" /> Create First
                    </Link>
                  )}
                </div>
              ) : (
                workspaces.slice(0, 4).map((ws, i) => (
                  <motion.div key={ws._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-[#16132e04] transition-colors border-b border-[#ececf3]/40 last:border-0">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#f67963] to-[#3b2fa8] flex items-center justify-center text-[12px] font-extrabold text-white flex-shrink-0"
                      style={{ fontFamily: "var(--font-display)" }}>
                      {ws.name?.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-[#16132e] truncate">{ws.name}</p>
                      <p className="text-[12.5px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                        {ws.createdAt ? new Date(ws.createdAt).toLocaleDateString() : "—"}
                      </p>
                    </div>
                    <span className="text-[12px] px-2 py-0.5 rounded-full border"
                      style={{ color: ws.status === "ACTIVE" ? "#f67963" : "#e8912d", borderColor: ws.status === "ACTIVE" ? "#f6796330" : "#e8912d30", background: ws.status === "ACTIVE" ? "#f6796310" : "#e8912d10", fontFamily: "var(--font-sans)" }}>
                      {ws.status || "ACTIVE"}
                    </span>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>

          {/* Projects + SDK status */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            className="rounded-2xl border border-[#ececf3] bg-[#ffffff] overflow-hidden"
            style={{ boxShadow: "0 4px 24px #16132e18" }}>
            <div className="h-[1.5px]" style={{ background: "linear-gradient(90deg,#3b2fa8,transparent)" }} />
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#ececf3]">
              <div>
                <p className="text-[12.5px] text-[#3b2fa8] mb-0.5"
                  style={{ fontFamily: "var(--font-sans)" }}>Active</p>
                <h2 className="text-sm font-extrabold text-[#16132e]"
                  style={{ fontFamily: "var(--font-display)" }}>Projects</h2>
              </div>
              <Link to="/organizer-dashboard/projects"
                className="flex items-center gap-1 text-[12.5px] text-[#64647d] hover:text-[#3b2fa8] transition-colors"
                style={{ fontFamily: "var(--font-sans)" }}>
                Manage <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="p-3">
              {projects.length === 0 ? (
                <div className="text-center py-8">
                  <FolderKanban className="w-8 h-8 text-[#8d8da6] mx-auto mb-2" />
                  <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>No projects yet</p>
                </div>
              ) : (
                projects.slice(0, 4).map((proj, i) => {
                  const sdkColor = proj.sdkVerified ? "#f67963" : "#e8912d";
                  return (
                    <div key={proj._id} className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-[#16132e04] transition-colors border-b border-[#ececf3]/40 last:border-0">
                      <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: sdkColor }} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-[#16132e] truncate">{proj.name}</p>
                        <p className="text-[12px]" style={{ color: sdkColor, fontFamily: "var(--font-sans)" }}>
                          {proj.sdkVerified ? "✓ SDK Verified" : "⚡ Pending Verification"}
                        </p>
                      </div>
                      <Link to="/organizer-dashboard/analytics"
                        className="text-[12px] text-[#64647d] hover:text-[#3b2fa8] flex items-center gap-0.5 transition-colors"
                        style={{ fontFamily: "var(--font-sans)" }}>
                        <BarChart3 className="w-3 h-3" />
                      </Link>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>

          {/* Notifications */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            className="rounded-2xl border border-[#ececf3] bg-[#ffffff] overflow-hidden"
            style={{ boxShadow: "0 4px 24px #16132e18" }}>
            <div className="h-[1.5px]" style={{ background: "linear-gradient(90deg,#e8912d,transparent)" }} />
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#ececf3]">
              <div>
                <p className="text-[12.5px] text-[#e8912d] mb-0.5"
                  style={{ fontFamily: "var(--font-sans)" }}>Latest</p>
                <h2 className="text-sm font-extrabold text-[#16132e]"
                  style={{ fontFamily: "var(--font-display)" }}>Notifications</h2>
              </div>
              {unread.length > 0 && (
                <span className="text-[12.5px] px-2 py-0.5 rounded-full bg-[#e8912d15] border border-[#e8912d30] text-[#e8912d] font-bold"
                  style={{ fontFamily: "var(--font-sans)" }}>{unread.length} new</span>
              )}
            </div>
            <div className="p-3">
              {notifs.length === 0 ? (
                <div className="text-center py-8">
                  <Bell className="w-8 h-8 text-[#8d8da6] mx-auto mb-2" />
                  <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>No notifications</p>
                </div>
              ) : (
                notifs.slice(0, 5).map((n, i) => {
                  const isUnread = !n.readBy?.includes(user?._id);
                  return (
                    <div key={n._id} className="flex items-start gap-3 px-3 py-3 rounded-xl hover:bg-[#16132e04] transition-colors border-b border-[#ececf3]/40 last:border-0">
                      <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${isUnread ? "bg-[#f67963] animate-pulse" : "bg-[#dcdcea]"}`} />
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-bold truncate ${isUnread ? "text-[#16132e]" : "text-[#64647d]"}`}>{n.title}</p>
                        <p className="text-[12.5px] text-[#64647d] truncate" style={{ fontFamily: "var(--font-sans)" }}>{n.message}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>

        {/* AI Widget + Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-5">

          {/* AI Terminal */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
            {firstVerifiedProj ? (
              <AiTerminalWidget projectId={firstVerifiedProj._id} projectName={firstVerifiedProj.name} />
            ) : (
              <div className="rounded-2xl border border-[#ececf3] bg-[#ffffff] p-5 flex items-center gap-4"
                style={{ boxShadow: "0 4px 24px #16132e18" }}>
                <div className="w-12 h-12 rounded-xl bg-[#7b72d415] border border-[#7b72d430] flex items-center justify-center flex-shrink-0">
                  <BrainCircuit className="w-6 h-6 text-[#7b72d4]" />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-[#16132e] mb-1">AI Insights Available</p>
                  <p className="text-[12.5px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                    Verify your SDK to unlock InsightFlow AI analytics insights
                  </p>
                </div>
              </div>
            )}
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.52 }}>
            <div className="rounded-2xl border border-[#ececf3] bg-[#ffffff] overflow-hidden"
              style={{ boxShadow: "0 4px 24px #16132e18" }}>
              <div className="h-[1.5px]" style={{ background: "linear-gradient(90deg,#e5484d,#e8912d,transparent)" }} />
              <div className="px-5 py-4 border-b border-[#ececf3]">
                <p className="text-[12.5px] text-[#e5484d] mb-0.5"
                  style={{ fontFamily: "var(--font-sans)" }}>InsightFlow Engine</p>
                <h2 className="text-sm font-extrabold text-[#16132e]"
                  style={{ fontFamily: "var(--font-display)" }}>Project Health Radar</h2>
              </div>
              <div className="p-4">
                {weakestProject ? (
                  <div className="rounded-xl border border-[#e5484d20] bg-[#f7f6fb] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-extrabold text-[#16132e]">{weakestProject.name}</p>
                        <p className="text-[12.5px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                          Lowest live score across your projects
                        </p>
                      </div>
                      <div className="px-3 py-1.5 rounded-xl border"
                        style={{
                          color: weakestProject.recentHealthScore >= 70 ? "#f67963" : weakestProject.recentHealthScore >= 40 ? "#e8912d" : "#e5484d",
                          borderColor: weakestProject.recentHealthScore >= 70 ? "#f6796330" : weakestProject.recentHealthScore >= 40 ? "#e8912d30" : "#e5484d30",
                          background: weakestProject.recentHealthScore >= 70 ? "#f6796310" : weakestProject.recentHealthScore >= 40 ? "#e8912d10" : "#e5484d10",
                          fontFamily: "var(--font-sans)",
                        }}>
                        {weakestProject.recentHealthScore}/100
                      </div>
                    </div>
                    <p className="text-[12px] text-[#4b4b66] mt-3 leading-relaxed" style={{ fontFamily: "var(--font-sans)" }}>
                      {weakestProject.recentHealthSummary || "Health engine is evaluating this project."}
                    </p>
                    <Link to="/organizer-dashboard/projects"
                      className="inline-flex items-center gap-1.5 mt-3 text-[12.5px] text-[#e5484d] hover:text-[#fb7185] transition-colors"
                      style={{ fontFamily: "var(--font-sans)" }}>
                      Open project workspace <ArrowUpRight className="w-3 h-3" />
                    </Link>
                  </div>
                ) : (
                  <div className="rounded-xl border border-[#ececf3] bg-[#f7f6fb] p-4">
                    <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                      Health scores auto-populate as alerts and weekly reports run.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* Quick Actions */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
            <div className="rounded-2xl border border-[#ececf3] bg-[#ffffff] overflow-hidden"
              style={{ boxShadow: "0 4px 24px #16132e18" }}>
              <div className="h-[1.5px]" style={{ background: "linear-gradient(90deg,#e5484d,#7b72d4,transparent)" }} />
              <div className="px-5 py-4 border-b border-[#ececf3]">
                <p className="text-[12.5px] text-[#e5484d] mb-0.5"
                  style={{ fontFamily: "var(--font-sans)" }}>Navigate</p>
                <h2 className="text-sm font-extrabold text-[#16132e]"
                  style={{ fontFamily: "var(--font-display)" }}>Quick Actions</h2>
              </div>
              <div className="p-3 grid grid-cols-2 gap-2">
                {[
                  { icon: BarChart3,    label: "Analytics",   sub: "DAU, Events, AI",   to: "/organizer-dashboard/analytics", color: "#e5604a" },
                  { icon: FolderKanban, label: "Projects",    sub: "Create & manage",   to: "/organizer-dashboard/projects",  color: "#3b2fa8" },
                  { icon: Building2,    label: "Workspaces",  sub: "Teams & projects",  to: "/organizer-dashboard/workspaces", color: "#7b72d4" },
                  { icon: Bell,         label: "Notifications", sub: `${unread.length} unread`, to: "/organizer-dashboard/notifications", color: "#e8912d" },
                ].map(({ icon: Icon, label, sub, to, color }) => (
                  <Link key={label} to={to}>
                    <motion.div whileHover={{ scale: 1.02, borderColor: `${color}40` }}
                      className="flex items-center gap-2.5 p-3 rounded-xl border border-[#ececf3] hover:bg-[#16132e04] transition-all group">
                      <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
                        <Icon className="w-3.5 h-3.5" style={{ color }} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#16132e] truncate">{label}</p>
                        <p className="text-[12px] text-[#64647d] truncate" style={{ fontFamily: "var(--font-sans)" }}>{sub}</p>
                      </div>
                    </motion.div>
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

      </div>
    </OrgLayout>
  );
};

export default OrgDashboard;
