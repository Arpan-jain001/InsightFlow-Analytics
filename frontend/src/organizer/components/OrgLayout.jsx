import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { LayoutDashboard, Sparkles, Building2, FolderKanban, BarChart3, Users, Bell, Settings, LifeBuoy, LogOut, Search, Plus, ChevronDown, Menu, X, BadgeCheck, Clock, CornerDownLeft, UserPlus } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import ChatBot from "../../components/ChatBot";

const BASE = import.meta.env.VITE_BACKEND_API_URL;
const NAV = [
  { icon: LayoutDashboard, label: "Overview", path: "/organizer-dashboard" },
  { icon: Building2, label: "Workspaces", path: "/organizer-dashboard/workspaces" },
  { icon: FolderKanban, label: "Projects", path: "/organizer-dashboard/projects" },
  { icon: BarChart3, label: "Analytics", path: "/organizer-dashboard/analytics" },
  { icon: Sparkles, label: "AI Insights", path: "/organizer-dashboard/analytics?tab=ai" },
  { icon: Users, label: "Members", path: "/organizer-dashboard/members" },
  { icon: Bell, label: "Inbox", path: "/organizer-dashboard/notifications" },
  { icon: Settings, label: "Settings", path: "/organizer-dashboard/settings" },
];
const TABS = [NAV[0], NAV[3], NAV[4], NAV[6]];
const ACTIONS = [
  { icon: Building2, label: "New workspace", to: "/organizer-dashboard/workspaces?new=1", hint: "Create a company or team space" },
  { icon: FolderKanban, label: "New project", to: "/organizer-dashboard/projects?new=1", hint: "Add a website or app and get an API key" },
  { icon: UserPlus, label: "Invite a member", to: "/organizer-dashboard/members", hint: "Add a teammate by email" },
];
const greet = () => { const h = new Date().getHours(); return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"; };

/* ───────── ⌘K command palette ───────── */
const Palette = ({ onClose }) => {
  const [q, setQ] = useState(""); const [i, setI] = useState(0); const nav = useNavigate();
  const items = useMemo(() => [...NAV.map((n) => ({ ...n, to: n.path, hint: "Go to page" })), ...ACTIONS, { icon: LifeBuoy, label: "Help Center", to: "/help", hint: "Guides, SDK setup and FAQs" }]
    .filter((x) => x.label.toLowerCase().includes(q.toLowerCase())), [q]);
  const go = (x) => { onClose(); nav(x.to); };
  return (
    <motion.div className="fixed inset-0 z-[9999] flex items-start justify-center px-4 pt-[14vh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-[#16132e]/40" onClick={onClose} />
      <motion.div initial={{ opacity: 0, y: -16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-[#ececf3] bg-white shadow-[0_50px_120px_-30px_rgba(22,19,46,.5)]">
        <div className="flex items-center gap-3 border-b border-[#ececf3] px-5 py-4"><Search className="h-5 w-5 text-[#64647d]" />
          <input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setI(0); }} placeholder="Search pages and actions…" className="flex-1 bg-transparent text-[15px] font-medium text-[#16132e] outline-none placeholder:text-[#8d8da6]"
            onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setI((v) => Math.min(v + 1, items.length - 1)); } if (e.key === "ArrowUp") { e.preventDefault(); setI((v) => Math.max(v - 1, 0)); } if (e.key === "Enter" && items[i]) go(items[i]); if (e.key === "Escape") onClose(); }} />
          <kbd className="rounded-md border border-[#ececf3] px-2 py-0.5 text-[12px] text-[#64647d]">Esc</kbd></div>
        <div className="max-h-[340px] overflow-y-auto p-2">
          {items.length === 0 && <p className="px-4 py-8 text-center text-sm text-[#64647d]">Nothing found</p>}
          {items.map((x, k) => (
            <button key={x.label} onMouseEnter={() => setI(k)} onClick={() => go(x)} className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition ${k === i ? "bg-[#fff1ee]" : ""}`}>
              <span className={`grid h-9 w-9 place-items-center rounded-xl ${k === i ? "bg-[#f67963] text-white" : "bg-[#f4f3fa] text-[#4b4b66]"}`}><x.icon className="h-4 w-4" /></span>
              <span className="flex-1"><span className="block text-[14px] font-bold text-[#16132e]">{x.label}</span><span className="block text-[12px] text-[#64647d]">{x.hint}</span></span>
              {k === i && <CornerDownLeft className="h-4 w-4 text-[#e5604a]" />}
            </button>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
};

const LogoutModal = ({ onConfirm, onCancel }) => (
  <motion.div className="fixed inset-0 z-[9999] grid place-items-center px-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
    <div className="absolute inset-0 bg-[#16132e]/40" onClick={onCancel} />
    <motion.div initial={{ scale: 0.92, y: 20 }} animate={{ scale: 1, y: 0 }} className="relative w-full max-w-sm rounded-[28px] border border-[#ececf3] bg-white p-7 text-center shadow-[0_40px_100px_-30px_rgba(22,19,46,.45)]">
      <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-[#fff1ee] text-[#f67963]"><LogOut className="h-7 w-7" /></div>
      <h3 className="text-xl font-extrabold text-[#16132e]">Sign out?</h3><p className="mt-1.5 text-sm text-[#4b4b66]">You will need to sign in again to reach the console.</p>
      <div className="mt-6 flex gap-3"><button onClick={onCancel} className="flex-1 rounded-2xl border border-[#ececf3] py-3 text-sm font-bold text-[#4b4b66] hover:border-[#dcdcea]">Stay</button><button onClick={onConfirm} className="flex-1 rounded-2xl bg-[#16132e] py-3 text-sm font-bold text-white hover:bg-[#2b2850]">Sign out</button></div>
    </motion.div>
  </motion.div>
);

const OrgLayout = ({ children }) => {
  const { pathname, search } = useLocation();
  const { user, logout } = useAuth();
  const [palette, setPalette] = useState(false), [logoutOpen, setLogoutOpen] = useState(false), [newMenu, setNewMenu] = useState(false), [userMenu, setUserMenu] = useState(false), [mobile, setMobile] = useState(false);
  const [unread, setUnread] = useState(0), [hoverRail, setHoverRail] = useState(null);
  const refNew = useRef(null), refUser = useRef(null);
  const isActive = (p) => {
    const [base, q] = p.split("?");
    if (base === "/organizer-dashboard") return pathname === base;
    if (q) return pathname.startsWith(base) && search.includes(q);
    if (base.endsWith("/analytics")) return pathname.startsWith(base) && !search.includes("tab=ai");
    return pathname.startsWith(base);
  };
  const verified = user?.verificationStatus === "VERIFIED";
  const initials = user?.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "O";

  useEffect(() => { setMobile(false); setNewMenu(false); setUserMenu(false); }, [pathname]);
  useEffect(() => {
    const k = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette(true); } };
    const c = (e) => { if (refNew.current && !refNew.current.contains(e.target)) setNewMenu(false); if (refUser.current && !refUser.current.contains(e.target)) setUserMenu(false); };
    window.addEventListener("keydown", k); document.addEventListener("mousedown", c);
    return () => { window.removeEventListener("keydown", k); document.removeEventListener("mousedown", c); };
  }, []);
  useEffect(() => {
    let controller;
    const run = async () => {
      controller?.abort();
      const request = new AbortController();
      controller = request;
      try {
        const response = await fetch(`${BASE}/api/notifications`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("accessToken")}` },
          signal: request.signal,
        });
        if (!response.ok) return;
        const { data } = await response.json();
        if (!request.signal.aborted) {
          setUnread((data || []).filter((notification) => !notification.readBy?.includes(user?._id)).length);
        }
      } catch {
        // Keep the last known count until the next successful fetch.
      }
    };
    run();
    const timer = setInterval(run, 60000);
    window.addEventListener("org:notifs-changed", run);
    return () => {
      controller?.abort();
      clearInterval(timer);
      window.removeEventListener("org:notifs-changed", run);
    };
  }, [user?._id, pathname]);

  return (
    <div className="org-console relative isolate flex min-h-screen flex-col overflow-x-hidden text-[#16132e]" style={{ background: "#f8f3ee" }}>
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[380px]" style={{ background: "linear-gradient(180deg, rgba(246,121,99,.13), transparent)" }} />
      {/* top bar */}
      <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
        <motion.div initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.55, ease: "easeOut" }}
          className="mx-auto flex h-[64px] max-w-[1600px] items-center gap-3 rounded-[28px] border border-[#ececf3] bg-white px-3 shadow-[0_18px_50px_-24px_rgba(22,19,46,.35)] sm:px-4">
          <Link to="/organizer-dashboard" className="group flex shrink-0 items-center gap-3 pr-2">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white shadow-[0_8px_20px_-8px_rgba(246,121,99,.7)] ring-1 ring-[#ececf3] transition group-hover:rotate-[-6deg] group-hover:scale-105"><img src="/logo-mark.png" alt="" className="h-6 w-auto" /></span>
            <span className="hidden leading-tight sm:block"><span className="block text-[17px] font-extrabold tracking-tight text-[#16132e]">Insight<span className="bg-gradient-to-r from-[#0a84ff] to-[#8b3dff] bg-clip-text text-transparent">Flow</span></span>
              <span className="block max-w-[150px] truncate text-[12.5px] font-semibold text-[#64647d]">{user?.companyName || "Organizer console"}</span></span>
          </Link>

          <nav className="relative mx-auto hidden items-center gap-1 rounded-full bg-[#f4f3fa] p-1 md:flex">
            {TABS.map((t) => (
              <Link key={t.path} to={t.path} className={`relative rounded-full px-4 py-2 text-[13.5px] font-bold transition-colors ${isActive(t.path) ? "text-white" : "text-[#4b4b66] hover:text-[#16132e]"}`}>
                {isActive(t.path) && <motion.span layoutId="org-tab" transition={{ type: "spring", stiffness: 420, damping: 34 }} className="absolute inset-0 rounded-full bg-[#16132e] shadow-[0_10px_24px_-10px_rgba(22,19,46,.7)]" />}
                <span className="relative flex items-center gap-2">{t.label === "AI Insights" && <Sparkles className="h-3.5 w-3.5" />}{t.label}{t.label === "Inbox" && unread > 0 && <span className="rounded-full bg-[#f67963] px-1.5 text-[10px] font-extrabold text-white">{unread}</span>}</span>
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <button onClick={() => setPalette(true)} className="hidden items-center gap-3 rounded-full border border-[#ececf3] bg-white py-2 pl-4 pr-2 text-[13px] text-[#64647d] transition hover:border-[#f67963]/50 lg:flex"><Search className="h-4 w-4" />Search<kbd className="rounded-lg bg-[#f4f3fa] px-2 py-1 text-[12px] font-bold text-[#4b4b66]">Ctrl K</kbd></button>
            <button onClick={() => setPalette(true)} aria-label="Search" className="grid h-11 w-11 place-items-center rounded-full border border-[#ececf3] bg-white text-[#4b4b66] lg:hidden"><Search className="h-[18px] w-[18px]" /></button>
            <Link to="/organizer-dashboard/notifications" aria-label="Inbox" className="relative hidden h-11 w-11 place-items-center rounded-full border border-[#ececf3] bg-white text-[#4b4b66] transition hover:border-[#f67963]/50 hover:text-[#f67963] sm:grid">
              <Bell className="h-[18px] w-[18px]" />{unread > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-[#e5484d] px-1 text-[10px] font-extrabold text-white ring-2 ring-white">{unread > 9 ? "9+" : unread}</span>}
            </Link>
            <div ref={refNew} className="relative">
              <button onClick={() => setNewMenu((v) => !v)} className="flex items-center gap-2 rounded-full bg-[#f67963] px-4 py-2.5 text-[13.5px] font-bold text-white shadow-[0_14px_30px_-12px_#f67963] transition hover:bg-[#e5604a] active:scale-95"><Plus className={`h-4 w-4 transition-transform ${newMenu ? "rotate-45" : ""}`} /><span className="hidden sm:inline">New</span></button>
              <AnimatePresence>{newMenu && (
                <motion.div initial={{ opacity: 0, y: -8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.96 }} className="absolute right-0 top-[calc(100%+10px)] w-72 rounded-3xl border border-[#ececf3] bg-white p-2 shadow-[0_30px_80px_-24px_rgba(22,19,46,.45)]">
                  {ACTIONS.map((a) => <Link key={a.label} to={a.to} className="flex items-center gap-3 rounded-2xl px-3 py-2.5 hover:bg-[#fff1ee]"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#fff1ee] text-[#f67963]"><a.icon className="h-4 w-4" /></span><span><span className="block text-[13.5px] font-bold text-[#16132e]">{a.label}</span><span className="block text-[12.5px] text-[#64647d]">{a.hint}</span></span></Link>)}
                </motion.div>)}</AnimatePresence>
            </div>
            <div ref={refUser} className="relative">
              <button onClick={() => setUserMenu((v) => !v)} className="flex items-center gap-2.5 rounded-full border border-[#ececf3] bg-white py-1 pl-1 pr-3 transition hover:border-[#f67963]/50">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-[#f67963] to-[#f5a25d] text-[12px] font-extrabold text-white">{initials}</span>
                <span className="hidden text-left leading-tight sm:block"><span className="block text-[12px] text-[#64647d]">{greet()}</span><span className="block max-w-[110px] truncate text-[13px] font-bold text-[#16132e]">{user?.name}</span></span>
                <ChevronDown className={`hidden h-4 w-4 text-[#64647d] transition-transform sm:block ${userMenu ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence>{userMenu && (
                <motion.div initial={{ opacity: 0, y: -8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.96 }} className="absolute right-0 top-[calc(100%+10px)] w-64 rounded-3xl border border-[#ececf3] bg-white p-2 shadow-[0_30px_80px_-24px_rgba(22,19,46,.45)]">
                  <div className="px-3 py-2.5"><p className="truncate text-[14px] font-bold text-[#16132e]">{user?.name}</p><p className="truncate text-[12px] text-[#64647d]">{user?.email}</p>
                    <span className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-bold ${verified ? "bg-[#a1f4e6]/50 text-[#0b6b58]" : "bg-[#ffe9c7] text-[#a8610f]"}`}>{verified ? <BadgeCheck className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}{verified ? "Verified organization" : "Pending approval"}</span></div>
                  <Link to="/organizer-dashboard/settings" className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[13px] font-semibold text-[#4b4b66] hover:bg-[#f4f3fa]"><Settings className="h-4 w-4" />Settings</Link>
                  <Link to="/help" className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[13px] font-semibold text-[#4b4b66] hover:bg-[#f4f3fa]"><LifeBuoy className="h-4 w-4" />Help center</Link>
                  <button onClick={() => { setUserMenu(false); setLogoutOpen(true); }} className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-[13px] font-semibold text-[#e5484d] hover:bg-[#fff1ee]"><LogOut className="h-4 w-4" />Sign out</button>
                </motion.div>)}</AnimatePresence>
            </div>
            <button onClick={() => setMobile(true)} aria-label="Menu" className="grid h-11 w-11 place-items-center rounded-full border border-[#ececf3] bg-white text-[#16132e] lg:hidden"><Menu className="h-5 w-5" /></button>
          </div>
        </motion.div>
      </header>

      {/* left icon rail */}
      <motion.aside initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.15, duration: 0.55 }}
        className="fixed left-6 top-[104px] z-30 hidden w-[68px] flex-col items-center gap-2 rounded-[34px] border border-[#ececf3] bg-white py-4 shadow-[0_18px_50px_-24px_rgba(22,19,46,.35)] lg:flex">
        {NAV.map(({ icon: Icon, label, path }) => {
          const on = isActive(path);
          return (
            <Link key={path} to={path} aria-label={label} onMouseEnter={() => setHoverRail(path)} onMouseLeave={() => setHoverRail(null)} className="relative grid h-12 w-12 place-items-center">
              {on && <motion.span layoutId="org-rail" transition={{ type: "spring", stiffness: 420, damping: 32 }} className="absolute inset-0 rounded-full bg-[#f67963] shadow-[0_14px_28px_-10px_#f67963]" />}
              <Icon className={`relative h-5 w-5 transition-colors ${on ? "text-white" : "text-[#64647d] hover:text-[#16132e]"}`} />
              {label === "Inbox" && unread > 0 && <span className="absolute right-0 top-0 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#e5484d] px-1 text-[10px] font-extrabold text-white ring-2 ring-white">{unread > 9 ? "9+" : unread}</span>}
              <AnimatePresence>{hoverRail === path && <motion.span initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="pointer-events-none absolute left-[60px] whitespace-nowrap rounded-xl bg-[#16132e] px-3 py-1.5 text-[12px] font-bold text-white shadow-lg">{label}</motion.span>}</AnimatePresence>
            </Link>
          );
        })}
        <span className="my-1 h-px w-8 bg-[#ececf3]" />
        <Link to="/help" aria-label="Help" className="grid h-12 w-12 place-items-center text-[#64647d] transition hover:text-[#16132e]"><LifeBuoy className="h-5 w-5" /></Link>
        <button onClick={() => setLogoutOpen(true)} aria-label="Sign out" className="grid h-12 w-12 place-items-center text-[#64647d] transition hover:text-[#e5484d]"><LogOut className="h-5 w-5" /></button>
      </motion.aside>

      <motion.main key={pathname} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="flex-1 pb-24 pt-[92px] lg:pl-[100px]">
        {children}
      </motion.main>

      <AnimatePresence>
        {mobile && (
          <motion.div className="fixed inset-0 z-50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-[#16132e]/40" onClick={() => setMobile(false)} />
            <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 320, damping: 34 }} className="absolute right-0 top-0 h-full w-[300px] bg-white p-5 shadow-2xl">
              <div className="mb-4 flex items-center justify-between"><span className="text-[17px] font-extrabold">Menu</span><button onClick={() => setMobile(false)} className="grid h-10 w-10 place-items-center rounded-full bg-[#f4f3fa]"><X className="h-4 w-4" /></button></div>
              {NAV.map(({ icon: Icon, label, path }) => <Link key={path} to={path} className={`mb-1 flex items-center gap-3 rounded-2xl px-4 py-3 text-[14px] font-bold ${isActive(path) ? "bg-[#f67963] text-white" : "text-[#4b4b66] hover:bg-[#f4f3fa]"}`}><Icon className="h-4 w-4" />{label}{label === "Inbox" && unread > 0 && <span className="ml-auto rounded-full bg-[#e5484d] px-2 text-[12px] text-white">{unread}</span>}</Link>)}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {!(pathname.endsWith("/analytics") && search.includes("tab=ai")) && <ChatBot chips={["How do I add a project?", "Where is my API key?", "How do I verify my SDK?", "How do I invite a teammate?"]} greeting="Hi, I am Flo. I can help you with projects, the SDK, your API key and inviting your team." />}
      <AnimatePresence>{palette && <Palette onClose={() => setPalette(false)} />}</AnimatePresence>
      <AnimatePresence>{logoutOpen && <LogoutModal onConfirm={() => { setLogoutOpen(false); logout(); }} onCancel={() => setLogoutOpen(false)} />}</AnimatePresence>
    </div>
  );
};
export default OrgLayout;
