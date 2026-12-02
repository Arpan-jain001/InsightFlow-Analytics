import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Search, Bell, LifeBuoy, LogOut, ChevronDown, Menu, X, CornerDownLeft, Plus } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import ChatBot from "../ChatBot";

const BASE = import.meta.env.VITE_BACKEND_API_URL;
const greet = () => { const h = new Date().getHours(); return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"; };

/* ───────── ⌘K palette ───────── */
const Palette = ({ items: base, onClose }) => {
  const [q, setQ] = useState(""); const [i, setI] = useState(0); const nav = useNavigate();
  const items = useMemo(() => base.filter((x) => x.label.toLowerCase().includes(q.toLowerCase())), [q, base]);
  const go = (x) => { onClose(); nav(x.to); };
  return (
    <motion.div className="fixed inset-0 z-[9999] flex items-start justify-center px-4 pt-[14vh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-[#16132e]/45" onClick={onClose} />
      <motion.div initial={{ opacity: 0, y: -16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-[#ececf3] bg-white shadow-[0_50px_120px_-30px_rgba(22,19,46,.5)]">
        <div className="flex items-center gap-3 border-b border-[#ececf3] px-5 py-4"><Search className="h-5 w-5 text-[#64647d]" />
          <input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setI(0); }} placeholder="Search pages…" className="flex-1 bg-transparent text-[15px] font-medium text-[#16132e] outline-none placeholder:text-[#8d8da6]"
            onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setI((v) => Math.min(v + 1, items.length - 1)); } if (e.key === "ArrowUp") { e.preventDefault(); setI((v) => Math.max(v - 1, 0)); } if (e.key === "Enter" && items[i]) go(items[i]); if (e.key === "Escape") onClose(); }} />
          <kbd className="rounded-md border border-[#ececf3] px-2 py-0.5 text-[11px] text-[#64647d]">Esc</kbd></div>
        <div className="max-h-[340px] overflow-y-auto p-2">
          {items.length === 0 && <p className="px-4 py-8 text-center text-sm text-[#64647d]">Nothing found</p>}
          {items.map((x, k) => (
            <button key={x.label} onMouseEnter={() => setI(k)} onClick={() => go(x)} className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition ${k === i ? "bg-[#f4f3fa]" : ""}`}>
              <span className="grid h-9 w-9 place-items-center rounded-xl text-white" style={{ background: k === i ? "var(--accent)" : "#b0b0c4" }}><x.icon className="h-4 w-4" /></span>
              <span className="flex-1 text-[14px] font-bold text-[#16132e]">{x.label}</span>
              {k === i && <CornerDownLeft className="h-4 w-4 text-[#64647d]" />}
            </button>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
};

const LogoutModal = ({ onConfirm, onCancel }) => (
  <motion.div className="fixed inset-0 z-[9999] grid place-items-center px-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
    <div className="absolute inset-0 bg-[#16132e]/45" onClick={onCancel} />
    <motion.div initial={{ scale: 0.92, y: 20 }} animate={{ scale: 1, y: 0 }} className="relative w-full max-w-sm rounded-[28px] border border-[#ececf3] bg-white p-7 text-center shadow-[0_40px_100px_-30px_rgba(22,19,46,.45)]">
      <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-[#f4f3fa]" style={{ color: "var(--accent)" }}><LogOut className="h-7 w-7" /></div>
      <h3 className="text-xl font-extrabold text-[#16132e]">Sign out?</h3><p className="mt-1.5 text-sm text-[#4b4b66]">You will need to sign in again to continue.</p>
      <div className="mt-6 flex gap-3"><button onClick={onCancel} className="flex-1 rounded-2xl border border-[#ececf3] py-3 text-sm font-bold text-[#4b4b66] hover:border-[#dcdcea]">Stay</button><button onClick={onConfirm} className="flex-1 rounded-2xl bg-[#16132e] py-3 text-sm font-bold text-white hover:bg-[#2b2850]">Sign out</button></div>
    </motion.div>
  </motion.div>
);

/**
 * Shared light console shell (top bar + left rail + ⌘K + chat).
 * props: nav[{icon,label,path,badge}], tabs (subset of nav), subtitle, homePath, accent, roleLabel, newMenu[{icon,label,to,hint}], inbox (path or null), chat {chips,greeting}|null
 */
const ConsoleShell = ({ children, nav, tabs, subtitle, homePath, accent = "#f67963", roleLabel, newMenu = [], inbox = null, chat = null, badges = {}, theme = "light", pageBg = "#f4f3f8", tint = "rgba(246,121,99,.12)" }) => {
  const dark = theme === "dark";
  const k = (l, d) => (dark ? d : l);
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const [palette, setPalette] = useState(false), [logoutOpen, setLogoutOpen] = useState(false), [newOpen, setNewOpen] = useState(false), [userOpen, setUserOpen] = useState(false), [mobile, setMobile] = useState(false);
  const [unread, setUnread] = useState(0), [hoverRail, setHoverRail] = useState(null);
  const refNew = useRef(null), refUser = useRef(null);
  const isActive = (p) => (p === homePath ? pathname === p : pathname.startsWith(p));
  const initials = user?.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "U";
  const badgeFor = (item) => (inbox && item.path === inbox ? unread : badges[item.path] || 0);

  useEffect(() => { setMobile(false); setNewOpen(false); setUserOpen(false); }, [pathname]);
  useEffect(() => {
    const k = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette(true); } };
    const c = (e) => { if (refNew.current && !refNew.current.contains(e.target)) setNewOpen(false); if (refUser.current && !refUser.current.contains(e.target)) setUserOpen(false); };
    window.addEventListener("keydown", k); document.addEventListener("mousedown", c);
    return () => { window.removeEventListener("keydown", k); document.removeEventListener("mousedown", c); };
  }, []);
  useEffect(() => {
    if (!inbox) return;
    let controller;
    const run = async () => {
      controller?.abort(); const req = new AbortController(); controller = req;
      try {
        const r = await fetch(`${BASE}/api/notifications`, { headers: { Authorization: `Bearer ${localStorage.getItem("accessToken")}` }, signal: req.signal });
        if (!r.ok) return; const { data } = await r.json();
        if (!req.signal.aborted) setUnread((data || []).filter((n) => !n.readBy?.includes(user?._id)).length);
      } catch { /* keep last count */ }
    };
    run(); const t = setInterval(run, 60000); window.addEventListener("notifs:changed", run);
    return () => { controller?.abort(); clearInterval(t); window.removeEventListener("notifs:changed", run); };
  }, [inbox, user?._id, pathname]);

  const paletteItems = [...nav.map((n) => ({ ...n, to: n.path })), ...newMenu.map((n) => ({ ...n })), { icon: LifeBuoy, label: "Help Center", to: "/help" }];
  const Badge = ({ n, ring = true }) => n > 0 ? <span className={`absolute right-0 top-0 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#e5484d] px-1 text-[10px] font-extrabold text-white ${ring ? "ring-2 ring-white" : ""}`}>{n > 9 ? "9+" : n}</span> : null;

  return (
    <div className="org-console relative isolate flex min-h-screen flex-col overflow-x-hidden text-[#16132e]" style={{ "--accent": accent, background: pageBg }}>
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[380px]" style={{ background: `linear-gradient(180deg, ${tint}, transparent)` }} />
      <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
        <motion.div initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.55, ease: "easeOut" }}
          className={`mx-auto flex h-[64px] max-w-[1600px] items-center gap-3 rounded-[28px] border px-3 sm:px-4 ${k("border-[#ececf3] bg-white shadow-[0_18px_50px_-24px_rgba(22,19,46,.35)]", "border-white/10 bg-[#16132e] shadow-[0_24px_60px_-24px_rgba(22,19,46,.85)]")}`}>
          <Link to={homePath} className="group flex shrink-0 items-center gap-3 pr-2">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white shadow-[0_8px_20px_-8px_rgba(22,19,46,.4)] ring-1 ring-[#ececf3] transition group-hover:rotate-[-6deg] group-hover:scale-105"><img src="/logo-mark.png" alt="" className="h-6 w-auto" /></span>
            <span className="hidden leading-tight sm:block"><span className={`block text-[17px] font-extrabold tracking-tight ${k("text-[#16132e]", "text-white")}`}>Insight<span className="bg-gradient-to-r from-[#0a84ff] to-[#8b3dff] bg-clip-text text-transparent">Flow</span></span>
              <span className="block text-[11.5px] font-bold" style={{ color: accent }}>{subtitle}</span></span>
          </Link>

          <nav className={`relative mx-auto hidden items-center gap-1 rounded-full p-1 md:flex ${k("bg-[#f4f3fa]", "bg-white/10")}`}>
            {tabs.map((t) => (
              <Link key={t.path} to={t.path} className={`relative rounded-full px-5 py-2 text-[13.5px] font-bold transition-colors ${isActive(t.path) ? k("text-white", "text-[#16132e]") : k("text-[#4b4b66] hover:text-[#16132e]", "text-white/70 hover:text-white")}`}>
                {isActive(t.path) && <motion.span layoutId="console-tab" transition={{ type: "spring", stiffness: 420, damping: 34 }} className={`absolute inset-0 rounded-full ${k("bg-[#16132e] shadow-[0_10px_24px_-10px_rgba(22,19,46,.7)]", "bg-white")}`} />}
                <span className="relative flex items-center gap-2">{t.label}{badgeFor(t) > 0 && <span className="rounded-full px-1.5 text-[10px] font-extrabold text-white" style={{ background: accent }}>{badgeFor(t)}</span>}</span>
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <button onClick={() => setPalette(true)} className={`hidden items-center gap-3 rounded-full border py-2 pl-4 pr-2 text-[13px] transition lg:flex ${k("border-[#ececf3] bg-white text-[#64647d] hover:border-[#dcdcea]", "border-white/15 bg-white/5 text-white/70 hover:border-white/30")}`}><Search className="h-4 w-4" />Search<kbd className={`rounded-lg px-2 py-1 text-[11px] font-bold ${k("bg-[#f4f3fa] text-[#4b4b66]", "bg-white/10 text-white/80")}`}>Ctrl K</kbd></button>
            <button onClick={() => setPalette(true)} aria-label="Search" className={`grid h-11 w-11 place-items-center rounded-full border lg:hidden ${k("border-[#ececf3] bg-white text-[#4b4b66]", "border-white/15 bg-white/5 text-white")}`}><Search className="h-[18px] w-[18px]" /></button>
            {inbox && <Link to={inbox} aria-label="Notifications" className={`relative hidden h-11 w-11 place-items-center rounded-full border transition sm:grid ${k("border-[#ececf3] bg-white text-[#4b4b66] hover:text-[#16132e]", "border-white/15 bg-white/5 text-white/80 hover:text-white")}`}><Bell className="h-[18px] w-[18px]" /><Badge n={unread} /></Link>}
            {newMenu.length > 0 && (
              <div ref={refNew} className="relative">
                <button onClick={() => setNewOpen((v) => !v)} className="flex items-center gap-2 rounded-full px-4 py-2.5 text-[13.5px] font-bold text-white transition active:scale-95" style={{ background: accent, boxShadow: `0 14px 30px -12px ${accent}` }}><Plus className={`h-4 w-4 transition-transform ${newOpen ? "rotate-45" : ""}`} /><span className="hidden sm:inline">New</span></button>
                <AnimatePresence>{newOpen && (
                  <motion.div initial={{ opacity: 0, y: -8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.96 }} className="absolute right-0 top-[calc(100%+10px)] w-72 rounded-3xl border border-[#ececf3] bg-white p-2 shadow-[0_30px_80px_-24px_rgba(22,19,46,.45)]">
                    {newMenu.map((a) => <Link key={a.label} to={a.to} className="flex items-center gap-3 rounded-2xl px-3 py-2.5 hover:bg-[#f4f3fa]"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f4f3fa]" style={{ color: accent }}><a.icon className="h-4 w-4" /></span><span><span className="block text-[13.5px] font-bold text-[#16132e]">{a.label}</span>{a.hint && <span className="block text-[11.5px] text-[#64647d]">{a.hint}</span>}</span></Link>)}
                  </motion.div>)}</AnimatePresence>
              </div>
            )}
            <div ref={refUser} className="relative">
              <button onClick={() => setUserOpen((v) => !v)} className={`flex items-center gap-2.5 rounded-full border py-1 pl-1 pr-3 transition ${k("border-[#ececf3] bg-white hover:border-[#dcdcea]", "border-white/15 bg-white/5 hover:border-white/30")}`}>
                <span className="grid h-9 w-9 place-items-center rounded-full text-[12px] font-extrabold text-white" style={{ background: `linear-gradient(135deg, ${accent}, #f5a25d)` }}>{initials}</span>
                <span className="hidden text-left leading-tight sm:block"><span className={`block text-[11px] ${k("text-[#64647d]", "text-white/60")}`}>{greet()}</span><span className={`block max-w-[110px] truncate text-[13px] font-bold ${k("text-[#16132e]", "text-white")}`}>{user?.name}</span></span>
                <ChevronDown className={`hidden h-4 w-4 transition-transform sm:block ${k("text-[#64647d]", "text-white/60")} ${userOpen ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence>{userOpen && (
                <motion.div initial={{ opacity: 0, y: -8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.96 }} className="absolute right-0 top-[calc(100%+10px)] w-64 rounded-3xl border border-[#ececf3] bg-white p-2 shadow-[0_30px_80px_-24px_rgba(22,19,46,.45)]">
                  <div className="px-3 py-2.5"><p className="truncate text-[14px] font-bold text-[#16132e]">{user?.name}</p><p className="truncate text-[12px] text-[#64647d]">{user?.email}</p>
                    <span className="mt-2 inline-flex rounded-full bg-[#f4f3fa] px-2.5 py-1 text-[11px] font-bold" style={{ color: accent }}>{roleLabel}</span></div>
                  <Link to="/help" className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[13px] font-semibold text-[#4b4b66] hover:bg-[#f4f3fa]"><LifeBuoy className="h-4 w-4" />Help center</Link>
                  <button onClick={() => { setUserOpen(false); setLogoutOpen(true); }} className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-[13px] font-semibold text-[#e5484d] hover:bg-[#fff1f1]"><LogOut className="h-4 w-4" />Sign out</button>
                </motion.div>)}</AnimatePresence>
            </div>
            <button onClick={() => setMobile(true)} aria-label="Menu" className={`grid h-11 w-11 place-items-center rounded-full border lg:hidden ${k("border-[#ececf3] bg-white text-[#16132e]", "border-white/15 bg-white/5 text-white")}`}><Menu className="h-5 w-5" /></button>
          </div>
        </motion.div>
      </header>

      <motion.aside initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.15, duration: 0.55 }}
        className={`fixed left-6 top-[104px] z-30 hidden w-[68px] flex-col items-center gap-2 rounded-[34px] border py-4 lg:flex ${k("border-[#ececf3] bg-white shadow-[0_18px_50px_-24px_rgba(22,19,46,.35)]", "border-white/10 bg-[#16132e] shadow-[0_24px_60px_-24px_rgba(22,19,46,.85)]")}`}>
        {nav.map((item) => {
          const on = isActive(item.path), Icon = item.icon;
          return (
            <Link key={item.path} to={item.path} aria-label={item.label} onMouseEnter={() => setHoverRail(item.path)} onMouseLeave={() => setHoverRail(null)} className="relative grid h-12 w-12 place-items-center">
              {on && <motion.span layoutId="console-rail" transition={{ type: "spring", stiffness: 420, damping: 32 }} className="absolute inset-0 rounded-full" style={{ background: accent, boxShadow: `0 14px 28px -10px ${accent}` }} />}
              <Icon className={`relative h-5 w-5 transition-colors ${on ? "text-white" : k("text-[#64647d] hover:text-[#16132e]", "text-white/60 hover:text-white")}`} />
              <Badge n={badgeFor(item)} />
              <AnimatePresence>{hoverRail === item.path && <motion.span initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="pointer-events-none absolute left-[60px] z-50 whitespace-nowrap rounded-xl bg-[#16132e] px-3 py-1.5 text-[12px] font-bold text-white shadow-lg">{item.label}</motion.span>}</AnimatePresence>
            </Link>
          );
        })}
        <span className={`my-1 h-px w-8 ${k("bg-[#ececf3]", "bg-white/15")}`} />
        <Link to="/help" aria-label="Help" className={`grid h-12 w-12 place-items-center transition ${k("text-[#64647d] hover:text-[#16132e]", "text-white/60 hover:text-white")}`}><LifeBuoy className="h-5 w-5" /></Link>
        <button onClick={() => setLogoutOpen(true)} aria-label="Sign out" className={`grid h-12 w-12 place-items-center transition ${k("text-[#64647d]", "text-white/60")} hover:text-[#ff6b70]`}><LogOut className="h-5 w-5" /></button>
      </motion.aside>

      <motion.main key={pathname} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="flex-1 pb-24 pt-[92px] lg:pl-[100px]">{children}</motion.main>

      <AnimatePresence>
        {mobile && (
          <motion.div className="fixed inset-0 z-50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-[#16132e]/45" onClick={() => setMobile(false)} />
            <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 320, damping: 34 }} className="absolute right-0 top-0 h-full w-[300px] overflow-y-auto bg-white p-5 shadow-2xl">
              <div className="mb-4 flex items-center justify-between"><span className="text-[17px] font-extrabold">Menu</span><button onClick={() => setMobile(false)} className="grid h-10 w-10 place-items-center rounded-full bg-[#f4f3fa]"><X className="h-4 w-4" /></button></div>
              {nav.map((item) => <Link key={item.path} to={item.path} className={`mb-1 flex items-center gap-3 rounded-2xl px-4 py-3 text-[14px] font-bold ${isActive(item.path) ? "text-white" : "text-[#4b4b66] hover:bg-[#f4f3fa]"}`} style={isActive(item.path) ? { background: accent } : undefined}><item.icon className="h-4 w-4" />{item.label}{badgeFor(item) > 0 && <span className="ml-auto rounded-full bg-[#e5484d] px-2 text-[11px] text-white">{badgeFor(item)}</span>}</Link>)}
              <Link to="/help" className="mb-1 flex items-center gap-3 rounded-2xl px-4 py-3 text-[14px] font-bold text-[#4b4b66] hover:bg-[#f4f3fa]"><LifeBuoy className="h-4 w-4" />Help center</Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {chat && <ChatBot chips={chat.chips} greeting={chat.greeting} />}
      <AnimatePresence>{palette && <Palette items={paletteItems} onClose={() => setPalette(false)} />}</AnimatePresence>
      <AnimatePresence>{logoutOpen && <LogoutModal onConfirm={() => { setLogoutOpen(false); logout(); }} onCancel={() => setLogoutOpen(false)} />}</AnimatePresence>
    </div>
  );
};
export default ConsoleShell;
