import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowLeft,
  Eye,
  FileBarChart,
  Flame,
  Gauge,
  MousePointer,
  RefreshCw,
  Route,
  Timer,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import UserLayout from "../components/UserLayout";
import { useUserApi } from "../hooks/useUserApi";
import RefreshButton from "../../components/ui/RefreshButton";

const COLORS = {
  cyan: "#0fa594",
  green: "#3b82f6",
  purple: "#7b72d4",
  amber: "#e8912d",
  pink: "#e5484d",
};

const Tip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-[#ececf3] bg-[#ffffff] px-3 py-2" style={{ boxShadow: "0 8px 24px #16132e2b" }}>
      <p className="mb-1 text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
        {label}
      </p>
      {payload.map((p) => (
        <p key={p.dataKey} className="text-xs font-bold" style={{ color: p.color, fontFamily: "var(--font-sans)" }}>
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, sub, color, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="relative overflow-hidden rounded-2xl border border-[#ececf3] bg-[#ffffff] p-5"
    style={{ boxShadow: "0 4px 24px #16132e18" }}
  >
    <div className="absolute inset-x-0 top-0 h-[1.5px] opacity-70" style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }} />
    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
      <Icon className="h-4 w-4" style={{ color }} />
    </div>
    <p className="text-2xl font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>
      {value}
    </p>
    <p className="mt-1 text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
      {label}
    </p>
    {sub ? (
      <p className="mt-1 text-[12px] text-[#dcdcea]" style={{ fontFamily: "var(--font-sans)" }}>
        {sub}
      </p>
    ) : null}
  </motion.div>
);

const MiniPanel = ({ title, eyebrow, children }) => (
  <div className="rounded-2xl border border-[#ececf3] bg-[#ffffff] p-5" style={{ boxShadow: "0 4px 24px #16132e18" }}>
    <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
      {eyebrow}
    </p>
    <h3 className="mb-4 mt-1 text-sm font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>
      {title}
    </h3>
    {children}
  </div>
);

const UserProjectAnalytics = () => {
  const { projectId } = useParams();
  const {
    getAnalyticsOverview,
    getDau,
    getRetention,
    getPageAnalytics,
    getHeatmap,
    getSessions,
    getExamAnalytics,
    getProjects,
    loading,
  } = useUserApi();

  const [project, setProject] = useState(null);
  const [overview, setOverview] = useState(null);
  const [dauData, setDauData] = useState([]);
  const [retention, setRetention] = useState([]);
  const [pages, setPages] = useState([]);
  const [heatmap, setHeatmap] = useState(null);
  const [sessions, setSessions] = useState(null);
  const [exam, setExam] = useState(null);
  const [dateRange, setDateRange] = useState("7d");

  const getRange = () => {
    const to = new Date();
    const days = dateRange === "7d" ? 7 : dateRange === "30d" ? 30 : 90;
    const from = new Date(Date.now() - days * 86400000);
    return { from: from.toISOString(), to: to.toISOString() };
  };

  const load = async () => {
    try {
      const { from, to } = getRange();
      const projRes = await getProjects();
      setProject((projRes?.data || []).find((item) => item._id === projectId) || null);

      const [ovRes, dauRes, retentionRes, pagesRes, heatmapRes, sessionsRes, examRes] = await Promise.all([
        getAnalyticsOverview(projectId, from, to),
        getDau(projectId, from, to),
        getRetention(projectId, from, to),
        getPageAnalytics(projectId, from, to),
        getHeatmap(projectId, from, to),
        getSessions(projectId, from, to),
        getExamAnalytics(projectId, from, to),
      ]);

      setOverview(ovRes?.data || null);
      setDauData((dauRes?.data || []).map((item) => ({ date: item._id?.slice(5), users: item.activeUsers })));
      setRetention(retentionRes?.data || []);
      setPages(pagesRes?.data?.pages || []);
      setHeatmap(heatmapRes?.data || null);
      setSessions(sessionsRes?.data || null);
      setExam(examRes?.data || null);
    } catch {}
  };

  useEffect(() => {
    load();
  }, [projectId, dateRange]);

  const topPage = useMemo(() => pages[0] || null, [pages]);
  const strongestRetention = useMemo(() => retention[0]?.rate ?? 0, [retention]);
  const category = overview?.category || { key: "general", label: "General Web App", journeysLabel: "User journeys" };

  const stats = [
    { icon: Activity, label: "Total Events", value: overview?.totalEvents ?? "-", color: COLORS.cyan },
    { icon: Users, label: "Unique Users", value: overview?.uniqueUsers ?? "-", color: COLORS.green },
    { icon: Gauge, label: "Bounce Rate", value: overview ? `${overview.bounceRate}%` : "-", color: COLORS.amber },
    { icon: MousePointer, label: "Avg Events / User", value: overview?.avgEventsPerUser ?? "-", color: COLORS.purple },
    { icon: Route, label: "Sessions", value: sessions?.summary?.totalSessions ?? "-", color: COLORS.pink },
    { icon: Eye, label: "Top Page", value: topPage?._id || "/", color: COLORS.cyan, sub: topPage ? `${topPage.totalViews} views` : "No page data" },
  ];

  return (
    <UserLayout>
      <div className="mx-auto max-w-screen-2xl px-4 py-8 sm:px-6">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <Link
            to="/dashboard/workspaces"
            className="mb-4 flex w-fit items-center gap-1.5 text-[12px] text-[#64647d] transition-colors hover:text-[#0b7f72]"
            style={{ fontFamily: "var(--font-sans)" }}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Workspaces
          </Link>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mb-1 text-[12px] text-[#0b7f72]" style={{ fontFamily: "var(--font-sans)" }}>
                User / Advanced Analytics
              </p>
              <h1 className="text-2xl font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>
                {project?.name || "Project Analytics"}
              </h1>
              <p className="mt-1 text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                {category.label} / {category.journeysLabel}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {["7d", "30d", "90d"].map((range) => (
                <button
                  key={range}
                  onClick={() => setDateRange(range)}
                  className="rounded-xl border px-3 py-2 text-[12px] font-bold transition-all"
                  style={{
                    borderColor: dateRange === range ? "#0fa59450" : "#ececf3",
                    background: dateRange === range ? "#0fa59415" : "transparent",
                    color: dateRange === range ? "#0fa594" : "#64647d",
                    fontFamily: "var(--font-sans)",
                  }}
                >
                  {range}
                </button>
              ))}
              <RefreshButton onClick={load} />
            </div>
          </div>
        </motion.div>

        <div className="mb-8 grid grid-cols-2 gap-4 xl:grid-cols-6">
          {stats.map((item, index) => (
            <StatCard key={item.label} {...item} delay={index * 0.06} />
          ))}
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-6">
            <MiniPanel title="Daily Activity" eyebrow="Usage trend">
              {dauData.length === 0 ? (
                <div className="flex h-56 items-center justify-center text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                  No data for selected range
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={240}>
                  <AreaChart data={dauData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                    <defs>
                      <linearGradient id="userActivityFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0fa594" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#0fa594" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ececf3" vertical={false} />
                    <XAxis dataKey="date" tick={{ fill: "#64647d", fontSize: 10, fontFamily: "var(--font-sans)" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#64647d", fontSize: 10, fontFamily: "var(--font-sans)" }} axisLine={false} tickLine={false} />
                    <Tooltip content={<Tip />} />
                    <Area type="monotone" dataKey="users" name="Active Users" stroke="#0fa594" strokeWidth={2.2} fill="url(#userActivityFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </MiniPanel>

            <div className="grid gap-6 lg:grid-cols-2">
              <MiniPanel title="Retention" eyebrow="Engagement">
                {retention.length === 0 ? (
                  <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                    Retention data is not available yet.
                  </p>
                ) : (
                  <>
                    <ResponsiveContainer width="100%" height={180}>
                      <AreaChart data={retention} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                        <defs>
                          <linearGradient id="retentionFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#7b72d4" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="#7b72d4" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ececf3" vertical={false} />
                        <XAxis dataKey="day" tick={{ fill: "#64647d", fontSize: 10, fontFamily: "var(--font-sans)" }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: "#64647d", fontSize: 10, fontFamily: "var(--font-sans)" }} axisLine={false} tickLine={false} />
                        <Tooltip content={<Tip />} />
                        <Area type="monotone" dataKey="rate" name="Retention %" stroke="#7b72d4" strokeWidth={2.2} fill="url(#retentionFill)" />
                      </AreaChart>
                    </ResponsiveContainer>
                    <p className="mt-3 text-[12px] text-[#4b4b66]" style={{ fontFamily: "var(--font-sans)" }}>
                      Day 0 retention is currently {strongestRetention}% for this project window.
                    </p>
                  </>
                )}
              </MiniPanel>

              <MiniPanel title="Top Events" eyebrow="Most frequent">
                {!overview?.topEvents?.length ? (
                  <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                    No event data yet.
                  </p>
                ) : (
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={overview.topEvents.map((event) => ({ name: event._id, count: event.count }))} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#ececf3" vertical={false} />
                      <XAxis dataKey="name" tick={{ fill: "#64647d", fontSize: 9, fontFamily: "var(--font-sans)" }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: "#64647d", fontSize: 10, fontFamily: "var(--font-sans)" }} axisLine={false} tickLine={false} />
                      <Tooltip content={<Tip />} />
                      <Bar dataKey="count" name="Events" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </MiniPanel>
            </div>

            <MiniPanel title="Page Performance" eyebrow="Pages">
              {!pages.length ? (
                <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                  No page analytics available yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {pages.slice(0, 6).map((page) => (
                    <div key={page._id || "/"} className="flex items-center justify-between rounded-xl border border-[#ececf3] bg-[#f7f6fb] px-4 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#16132e]">{page._id || "/"}</p>
                        <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                          {page.uniqueUsers} users
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-extrabold text-[#0b7f72]" style={{ fontFamily: "var(--font-display)" }}>
                          {page.totalViews}
                        </p>
                        <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                          views
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </MiniPanel>
          </div>

          <div className="space-y-6">
            <MiniPanel title="Heatmap Readiness" eyebrow="Interactions">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#ececf3] bg-[#f7f6fb] p-4">
                  <p className="text-2xl font-extrabold text-[#e8912d]" style={{ fontFamily: "var(--font-display)" }}>
                    {heatmap?.points?.length || 0}
                  </p>
                  <p className="mt-1 text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                    click clusters
                  </p>
                </div>
                <div className="rounded-xl border border-[#ececf3] bg-[#f7f6fb] p-4">
                  <p className="text-2xl font-extrabold text-[#7b72d4]" style={{ fontFamily: "var(--font-display)" }}>
                    {heatmap?.scrollDepth?.[0]?.avgScrollDepth ?? 0}%
                  </p>
                  <p className="mt-1 text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                    avg scroll
                  </p>
                </div>
              </div>
              <p className="mt-4 text-[12px] leading-6 text-[#4b4b66]" style={{ fontFamily: "var(--font-sans)" }}>
                {heatmap?.hasCoordinateData
                  ? "Coordinate-based interaction data is available. You can now evolve this into a visual click heatmap layer."
                  : "No coordinate-level click data has been ingested yet. Add x/y coordinates from the tracking script to unlock true click heatmaps."}
              </p>
            </MiniPanel>

            <MiniPanel title="Session Journey" eyebrow="Journey analysis">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#ececf3] bg-[#f7f6fb] p-4">
                  <p className="text-2xl font-extrabold text-[#0b7f72]" style={{ fontFamily: "var(--font-display)" }}>
                    {sessions?.summary?.totalSessions ?? 0}
                  </p>
                  <p className="mt-1 text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                    sessions
                  </p>
                </div>
                <div className="rounded-xl border border-[#ececf3] bg-[#f7f6fb] p-4">
                  <p className="text-2xl font-extrabold text-[#2563eb]" style={{ fontFamily: "var(--font-display)" }}>
                    {sessions?.summary?.avgDurationSeconds ?? 0}s
                  </p>
                  <p className="mt-1 text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                    avg duration
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {(sessions?.sessions || []).slice(0, 3).map((session) => (
                  <div key={session.sessionId} className="rounded-xl border border-[#ececf3] bg-[#f7f6fb] p-4">
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <p className="text-xs font-bold text-[#16132e]">{session.userKey || "anonymous user"}</p>
                      <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                        {session.durationSeconds}s
                      </p>
                    </div>
                    <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                      {session.events?.map((event) => event.eventName).join(" -> ") || "No events"}
                    </p>
                  </div>
                ))}
                {!sessions?.sessions?.length ? (
                  <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                    No session journeys available yet.
                  </p>
                ) : null}
              </div>
            </MiniPanel>

            {(category.key === "edtech" || exam?.hasExamSignals) ? (
            <MiniPanel title="Exam Analytics" eyebrow="EdTech / coaching">
              {exam?.hasExamSignals ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-[#ececf3] bg-[#f7f6fb] p-4">
                      <p className="text-2xl font-extrabold text-[#c43a3f]" style={{ fontFamily: "var(--font-display)" }}>
                        {exam.questionDropOffs?.[0]?.quits ?? 0}
                      </p>
                      <p className="mt-1 text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                        top question exits
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#ececf3] bg-[#f7f6fb] p-4">
                      <p className="text-2xl font-extrabold text-[#e8912d]" style={{ fontFamily: "var(--font-display)" }}>
                        {exam.reattempts?.[0]?.reattemptRate ?? 0}%
                      </p>
                      <p className="mt-1 text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                        reattempt rate
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {(exam.sectionDifficulty || []).slice(0, 4).map((section) => (
                      <div key={section.section} className="flex items-center gap-3 rounded-xl border border-[#ececf3] bg-[#f7f6fb] px-4 py-3">
                        <Flame className="h-4 w-4 text-[#c43a3f]" />
                        <div className="flex-1">
                          <p className="text-sm font-bold text-[#16132e]">{section.section}</p>
                          <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                            {section.issues} friction signals
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-[12px] leading-6 text-[#4b4b66]" style={{ fontFamily: "var(--font-sans)" }}>
                  No dedicated exam events have been received yet. Once the product sends `exam_start`, `question_quit`, `question_retry`, or `timeSpent` payloads, InsightFlow will surface question-level and section-level analytics here.
                </p>
              )}
            </MiniPanel>
            ) : (
            <MiniPanel title="Journey Focus" eyebrow="Category intelligence">
              <p className="text-[12px] leading-6 text-[#4b4b66]" style={{ fontFamily: "var(--font-sans)" }}>
                This project is currently classified as {category.label}. InsightFlow is prioritizing {category.journeysLabel.toLowerCase()} instead of exam-specific analytics for this experience.
              </p>
            </MiniPanel>
            )}
          </div>
        </div>

        <div className="mt-6 grid gap-6 xl:grid-cols-2">
          <MiniPanel title="Top Pages by Views" eyebrow="Content performance">
            {!pages.length ? (
              <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                No page view dataset available.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart
                  data={pages.slice(0, 6).map((page) => ({
                    name: (page._id || "/").slice(0, 14),
                    views: page.totalViews,
                  }))}
                  margin={{ top: 5, right: 5, bottom: 5, left: -20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#ececf3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: "#64647d", fontSize: 9, fontFamily: "var(--font-sans)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#64647d", fontSize: 10, fontFamily: "var(--font-sans)" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<Tip />} />
                  <Bar dataKey="views" name="Views" fill="#0fa594" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </MiniPanel>

          <MiniPanel title="Product Summary" eyebrow="Quick read">
            <div className="space-y-3">
              {[
                `This project recorded ${overview?.totalEvents ?? 0} events across ${overview?.uniqueUsers ?? 0} users in the selected range.`,
                `Retention starts at ${retention?.[0]?.rate ?? 0}% and the strongest page right now is ${topPage?._id || "/"}.`,
                `InsightFlow is now surfacing page, session, heatmap readiness, and exam analytics from the same product view.`,
              ].map((line) => (
                <div key={line} className="rounded-xl border border-[#ececf3] bg-[#f7f6fb] px-4 py-3">
                  <p className="text-[12px] leading-6 text-[#4b4b66]" style={{ fontFamily: "var(--font-sans)" }}>
                    {line}
                  </p>
                </div>
              ))}
            </div>
          </MiniPanel>
        </div>
      </div>
    </UserLayout>
  );
};

export default UserProjectAnalytics;
