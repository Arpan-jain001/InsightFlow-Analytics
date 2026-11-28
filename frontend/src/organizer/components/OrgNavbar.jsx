import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { LayoutDashboard, Building2, FolderKanban, BarChart3, Users, Bell, Settings, LogOut, Menu, X, BadgeCheck, Clock, ChevronDown } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

const NAV = [
  { icon: LayoutDashboard, label: "Overview", path: "/organizer-dashboard" },
  { icon: Building2, label: "Workspaces", path: "/organizer-dashboard/workspaces" },
  { icon: FolderKanban, label: "Projects", path: "/organizer-dashboard/projects" },
  { icon: BarChart3, label: "Analytics", path: "/organizer-dashboard/analytics" },
  { icon: Users, label: "Members", path: "/organizer-dashboard/members" },
  { icon: Bell, label: "Inbox", path: "/organizer-dashboard/notifications" },
  { icon: Settings, label: "Settings", path: "/organizer-dashboard/settings" },
];

const LogoutModal = ({ onConfirm, onCancel }) => (
  <motion.div className="fixed inset-0 z-[9999] grid place-items-center px-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
    <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={onCancel} />
    <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="relative w-full max-w-sm overflow-hidden rounded-[28px] border border-white/10 bg-[#18153a]/90 p-7 text-center shadow-[0_40px_100px_-20px_rgba(0,0,0,.8)] backdrop-blur-2xl">
      <span className="absolute -top-16 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-[#f67963]/30 blur-3xl" />
      <motion.div className="relative mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-[#f67963]/15 text-[#f67963]" initial={{ rotate: -12, scale: 0.8 }} animate={{ rotate: 0, scale: 1 }}><LogOut className="h-7 w-7" /></motion.div>
      <h3 className="relative text-xl font-extrabold text-white">Sign out?</h3>
      <p className="relative mt-1.5 text-sm text-[#b3b1d3]">You will need to sign in again to reach the console.</p>
      <div className="relative mt-7 flex gap-3">
        <button onClick={onCancel} className="flex-1 rounded-2xl border border-white/10 py-3 text-sm font-bold text-[#b3b1d3] transition hover:border-white/30 hover:text-white">Stay</button>
        <button onClick={onConfirm} className="flex-1 rounded-2xl bg-[#f67963] py-3 text-sm font-bold text-white shadow-[0_14px_30px_-10px_#f67963] transition hover:bg-[#e5604a]">Sign out</button>
      </div>
    </motion.div>
  </motion.div>
);

const OrgNavbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const [hover, setHover] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const menuRef = useRef(null);
  const initials = user?.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "O";
  const verified = user?.verificationStatus === "VERIFIED";
  const isActive = (p) => (p === "/organizer-dashboard" ? pathname === p : pathname.startsWith(p));

  useEffect(() => { const f = () => setScrolled(window.scrollY > 12); f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, []);
  useEffect(() => { const c = (e) => menuRef.current && !menuRef.current.contains(e.target) && setMenu(false); document.addEventListener("mousedown", c); return () => document.removeEventListener("mousedown", c); }, []);
  useEffect(() => { setMobileOpen(false); setMenu(false); }, [pathname]);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
        <motion.div initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6, ease: "easeOut" }}
          className={`pointer-events-auto relative mx-auto max-w-[1280px] rounded-full border backdrop-blur-2xl backdrop-saturate-150 transition-all duration-300 ${scrolled ? "border-white/15 bg-[#18153a]/80 shadow-[0_20px_60px_-20px_rgba(0,0,0,.8)]" : "border-white/10 bg-[#18153a]/55"}`}>
          <span className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
          <div className="flex h-14 items-center justify-between gap-3 pl-4 pr-2 sm:h-[62px] sm:pl-5">
            <Link to="/organizer-dashboard" className="group flex shrink-0 items-center gap-2.5 select-none">
              <img src="/logo-mark.png" alt="" className="h-8 w-auto transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3" draggable="false" />
              <span className="hidden flex-col leading-none sm:flex">
                <span className="text-[19px] font-extrabold tracking-tight"><span className="text-white">Insight</span><span className="bg-gradient-to-r from-[#4aa8ff] to-[#b07bff] bg-clip-text text-transparent">Flow</span></span>
                <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#f67963]">Organizer</span>
              </span>
            </Link>

            <nav className="hidden items-center gap-0.5 lg:flex">
              {NAV.map(({ icon: Icon, label, path }) => {
                const on = hover ? hover === path : isActive(path);
                return (
                  <Link key={path} to={path} onMouseEnter={() => setHover(path)} onMouseLeave={() => setHover(null)}
                    className={`relative flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors ${isActive(path) ? "text-white" : "text-[#b3b1d3] hover:text-white"}`}>
                    {on && <motion.span layoutId="org-pill" transition={{ type: "spring", stiffness: 420, damping: 34 }} className={`absolute inset-0 rounded-full ${isActive(path) && !hover ? "bg-[#f67963]/20 ring-1 ring-[#f67963]/40" : "bg-white/10"}`} />}
                    <Icon className={`relative h-4 w-4 ${isActive(path) ? "text-[#f67963]" : ""}`} /><span className="relative">{label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <span className={`hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold md:flex ${verified ? "border-[#2bb89a]/30 bg-[#2bb89a]/10 text-[#2bb89a]" : "border-[#ffc46b]/30 bg-[#ffc46b]/10 text-[#ffc46b]"}`}>
                {verified ? <BadgeCheck className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}{verified ? "Verified org" : "Pending approval"}
              </span>
              <div ref={menuRef} className="relative">
                <button onClick={() => setMenu((m) => !m)} className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1 pl-1 pr-2.5 transition hover:border-[#f67963]/50">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-[#f67963] to-[#f5a25d] text-[11px] font-extrabold text-white shadow-[0_0_18px_#f6796366]">{initials}</span>
                  <span className="hidden text-[13px] font-semibold text-white sm:block">{user?.name?.split(" ")[0]}</span>
                  <ChevronDown className={`h-3.5 w-3.5 text-[#b3b1d3] transition-transform ${menu ? "rotate-180" : ""}`} />
                </button>
                <AnimatePresence>
                  {menu && (
                    <motion.div initial={{ opacity: 0, y: -8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.96 }}
                      className="absolute right-0 top-[calc(100%+10px)] w-64 overflow-hidden rounded-2xl border border-white/10 bg-[#18153a]/95 p-2 shadow-[0_30px_80px_-20px_rgba(0,0,0,.9)] backdrop-blur-2xl">
                      <div className="px-3 py-2.5"><p className="truncate text-[14px] font-bold text-white">{user?.name}</p><p className="truncate text-[12px] text-[#b3b1d3]">{user?.email}</p></div>
                      <Link to="/organizer-dashboard/settings" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-[#b3b1d3] hover:bg-white/5 hover:text-white"><Settings className="h-4 w-4" />Settings</Link>
                      <button onClick={() => { setMenu(false); setShowLogout(true); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-[#f67963] hover:bg-[#f67963]/10"><LogOut className="h-4 w-4" />Sign out</button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <button onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menu" className="grid h-10 w-10 place-items-center rounded-full text-white hover:bg-white/10 lg:hidden">{mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
            </div>
          </div>
        </motion.div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div initial={{ opacity: 0, y: -10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10 }}
              className="pointer-events-auto mx-auto mt-2 max-w-[1280px] rounded-3xl border border-white/10 bg-[#18153a]/95 p-3 shadow-2xl backdrop-blur-2xl lg:hidden">
              {NAV.map(({ icon: Icon, label, path }) => (
                <Link key={path} to={path} className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-[14px] font-semibold ${isActive(path) ? "bg-[#f67963]/15 text-[#f67963]" : "text-[#b3b1d3] hover:bg-white/5"}`}><Icon className="h-4 w-4" />{label}</Link>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <AnimatePresence>{showLogout && <LogoutModal onConfirm={() => { setShowLogout(false); logout(); }} onCancel={() => setShowLogout(false)} />}</AnimatePresence>
    </>
  );
};
export default OrgNavbar;
