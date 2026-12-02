// src/admin/pages/AdminWorkspaces.jsx
import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2, Trash2, RefreshCw, Search,
  ChevronLeft, ChevronRight, ChevronDown, ChevronUp,
  Users, FolderKanban, Mail, Calendar, Shield,
  CheckCircle2, Clock, XCircle, Copy, Check, X
} from "lucide-react";
import AdminLayout from "../components/AdminLayout";
import TypedDeleteModal from "../../components/TypedDeleteModal";
import RefreshButton from "../../components/ui/RefreshButton";
import { OrbitSpinner } from "../../components/ui/InsightLoader";

const BASE = import.meta.env.VITE_BACKEND_API_URL;
const headers = () => ({
  Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
  "Content-Type": "application/json",
});

/* ── Copy Button ─────────────────────────────────────── */
const CopyBtn = ({ text }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = (e) => {
    e.stopPropagation();
    try {
      navigator.clipboard.writeText(text).then(() => {
        setCopied(true); setTimeout(() => setCopied(false), 2000);
      }).catch(() => {
        const el = document.createElement("textarea");
        el.value = text; el.style.cssText = "position:fixed;top:-9999px;opacity:0";
        document.body.appendChild(el); el.select(); document.execCommand("copy"); document.body.removeChild(el);
        setCopied(true); setTimeout(() => setCopied(false), 2000);
      });
    } catch {}
  };
  return (
    <motion.button type="button" whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={handleCopy}
      className="flex items-center gap-1 px-1.5 py-0.5 rounded-lg flex-shrink-0"
      style={{ color: copied ? "#2bb89a" : "#64647d", background: copied ? "#2bb89a15" : "transparent" }}>
      {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
    </motion.button>
  );
};

/* ── Detail Modal ────────────────────────────────────── */
const DetailModal = ({ ws, onClose, onDelete }) => {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${BASE}/api/admin/workspaces/${ws._id}`, { headers: headers() });
        const data = await res.json();
        setDetails(data?.data);
      } catch {}
      finally { setLoading(false); }
    };
    load();
  }, [ws._id]);

  const VER_CFG = {
    VERIFIED: { color: "#1f9d83", icon: CheckCircle2 },
    PENDING:  { color: "#e8912d", icon: Clock },
    REJECTED: { color: "#4b3fd6", icon: XCircle },
  };

  const owner = details?.workspace?.ownerId;
  const members = details?.members || [];
  const projects = details?.projects || [];
  const verCfg = VER_CFG[owner?.verificationStatus] || VER_CFG.PENDING;
  const VerIcon = verCfg.icon;

  return (
    <motion.div className="fixed inset-0 z-[9999] flex items-center justify-center px-4 py-6"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-[#16132e]/45" onClick={onClose} />
      <motion.div
        className="relative w-full max-w-2xl rounded-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
        initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
        style={{ background: "linear-gradient(135deg,#ffffff 0%,#ffffff 100%)", border: "1px solid #5b4be022", boxShadow: "0 0 80px #5b4be008, 0 20px 80px #16132e2b" }}>
        <div className="h-[2px] bg-gradient-to-r from-[#5b4be0] via-[#5a4fc4] to-[#0e9ec2]" />

        {/* Modal header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#ececf3]">
          <div>
            <p className="text-[12px] text-[#4b3fd6] mb-0.5" style={{ fontFamily: "var(--font-sans)" }}>Workspace Details</p>
            <h2 className="text-base font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>
              {ws.name}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => onDelete(ws)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#5b4be030] text-[#4b3fd6] hover:bg-[#5b4be010] transition-all text-[12px] font-bold"
              style={{ fontFamily: "var(--font-sans)" }}>
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </motion.button>
            <button onClick={onClose} className="w-8 h-8 rounded-xl border border-[#ececf3] flex items-center justify-center text-[#64647d] hover:text-[#4b4b66] transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <OrbitSpinner size={44} />
          </div>
        ) : (
          <div className="p-6 space-y-5">

            {/* ── Workspace Info ── */}
            <section>
              <p className="text-[12px] text-[#4b3fd6] mb-3 flex items-center gap-2"
                style={{ fontFamily: "var(--font-sans)" }}>
                <Building2 className="w-3.5 h-3.5" /> Workspace Info
              </p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {[
                  { label: "Workspace ID", value: ws._id, copy: true },
                  { label: "Name",         value: ws.name },
                  { label: "Status",       value: ws.status || "ACTIVE" },
                  { label: "Members",      value: `${members.length} active` },
                  { label: "Projects",     value: `${projects.length} total` },
                  { label: "Created",      value: ws.createdAt ? new Date(ws.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—" },
                ].map(({ label, value, copy }) => (
                  <div key={label} className="p-3 rounded-xl bg-[#f7f6fb] border border-[#ececf3]">
                    <p className="text-[11.5px] text-[#64647d] mb-1" style={{ fontFamily: "var(--font-sans)" }}>{label}</p>
                    <div className="flex items-center gap-1">
                      <p className="text-[12px] text-[#16132e] font-bold truncate" style={{ fontFamily: "var(--font-sans)" }}>{value || "—"}</p>
                      {copy && <CopyBtn text={value} />}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* ── Owner Info ── */}
            <section>
              <p className="text-[12px] text-[#7b72d4] mb-3 flex items-center gap-2"
                style={{ fontFamily: "var(--font-sans)" }}>
                <Shield className="w-3.5 h-3.5" /> Owner Details
              </p>
              {owner ? (
                <div className="rounded-2xl border border-[#ececf3] bg-[#f7f6fb] p-4">
                  <div className="flex items-start gap-4">
                    {/* Avatar */}
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#7b72d4] to-[#5a4fc4] flex items-center justify-center text-base font-extrabold text-white flex-shrink-0"
                      style={{ fontFamily: "var(--font-display)", boxShadow: "0 0 16px #7b72d433" }}>
                      {owner.name?.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <p className="text-sm font-extrabold text-[#16132e]">{owner.name}</p>
                        {/* Verification badge */}
                        <span className="flex items-center gap-1 text-[11.5px] px-2 py-0.5 rounded-full border font-bold"
                          style={{ color: verCfg.color, borderColor: `${verCfg.color}30`, background: `${verCfg.color}10`, fontFamily: "var(--font-sans)" }}>
                          <VerIcon className="w-3 h-3" />
                          {owner.verificationStatus || "PENDING"}
                        </span>
                        <span className="text-[11.5px] px-2 py-0.5 rounded-full border font-bold"
                          style={{ color: owner.status === "ACTIVE" ? "#2bb89a" : "#5b4be0", borderColor: owner.status === "ACTIVE" ? "#2bb89a30" : "#5b4be030", background: owner.status === "ACTIVE" ? "#2bb89a10" : "#5b4be010", fontFamily: "var(--font-sans)" }}>
                          {owner.status || "ACTIVE"}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                        {[
                          { icon: Mail,     label: "Email",   value: owner.email, copy: true },
                          { icon: Building2,label: "Company", value: owner.companyName || "—" },
                          { icon: Shield,   label: "Role",    value: owner.role },
                          { icon: Calendar, label: "Joined",  value: owner.createdAt ? new Date(owner.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—" },
                        ].map(({ icon: Icon, label, value, copy }) => (
                          <div key={label} className="flex items-center gap-2">
                            <Icon className="w-3 h-3 text-[#64647d] flex-shrink-0" />
                            <span className="text-[12px] text-[#64647d] flex-shrink-0"
                              style={{ fontFamily: "var(--font-sans)" }}>{label}:</span>
                            <span className="text-[12px] text-[#4b4b66] truncate"
                              style={{ fontFamily: "var(--font-sans)" }}>{value}</span>
                            {copy && <CopyBtn text={value} />}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>Owner info not available</p>
              )}
            </section>

            {/* ── Projects ── */}
            <section>
              <p className="text-[12px] text-[#0b7a99] mb-3 flex items-center gap-2"
                style={{ fontFamily: "var(--font-sans)" }}>
                <FolderKanban className="w-3.5 h-3.5" /> Projects ({projects.length})
              </p>
              {projects.length === 0 ? (
                <div className="p-4 rounded-xl bg-[#f7f6fb] border border-[#ececf3] text-center">
                  <p className="text-[12px] text-[#dcdcea]" style={{ fontFamily: "var(--font-sans)" }}>No projects yet</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {projects.map(proj => (
                    <div key={proj._id} className="p-3 rounded-xl bg-[#f7f6fb] border border-[#ececf3]">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#0e9ec2] to-[#2bb89a] flex items-center justify-center text-[12px] font-extrabold text-white flex-shrink-0"
                            style={{ fontFamily: "var(--font-display)" }}>
                            {proj.name?.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#16132e] truncate">{proj.name}</p>
                            <div className="flex items-center gap-1 mt-0.5">
                              <code className="text-[11.5px] text-[#dcdcea] truncate" style={{ fontFamily: "var(--font-sans)" }}>{proj._id}</code>
                              <CopyBtn text={proj._id} />
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1 flex-shrink-0">
                          <span className="text-[11.5px] px-2 py-0.5 rounded-full border font-bold"
                            style={{ color: proj.status === "ACTIVE" ? "#2bb89a" : "#e8912d", borderColor: proj.status === "ACTIVE" ? "#2bb89a30" : "#e8912d30", background: proj.status === "ACTIVE" ? "#2bb89a10" : "#e8912d10", fontFamily: "var(--font-sans)" }}>
                            {proj.status || "ACTIVE"}
                          </span>
                          <span className="text-[11.5px] text-[#dcdcea]" style={{ fontFamily: "var(--font-sans)" }}>
                            {proj.createdAt ? new Date(proj.createdAt).toLocaleDateString() : "—"}
                          </span>
                        </div>
                      </div>
                      {/* Domains */}
                      {proj.allowedDomains?.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {proj.allowedDomains.map(d => (
                            <span key={d} className="text-[11.5px] px-2 py-0.5 rounded-full border border-[#0e9ec220] bg-[#0e9ec208] text-[#0b7a99]"
                              style={{ fontFamily: "var(--font-sans)" }}>{d}</span>
                          ))}
                        </div>
                      )}
                      {proj.allowedDomains?.length === 0 && (
                        <p className="mt-1.5 text-[11.5px] text-[#dcdcea]" style={{ fontFamily: "var(--font-sans)" }}>All domains allowed</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* ── Members ── */}
            <section>
              <p className="text-[12px] text-[#1f9d83] mb-3 flex items-center gap-2"
                style={{ fontFamily: "var(--font-sans)" }}>
                <Users className="w-3.5 h-3.5" /> Members ({members.length})
              </p>
              {members.length === 0 ? (
                <div className="p-4 rounded-xl bg-[#f7f6fb] border border-[#ececf3] text-center">
                  <p className="text-[12px] text-[#dcdcea]" style={{ fontFamily: "var(--font-sans)" }}>No members yet</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {members.map(m => {
                    const ROLE_C = { OWNER: "#5b4be0", ADMIN: "#7b72d4", MEMBER: "#0e9ec2", VIEWER: "#2bb89a" };
                    const rc = ROLE_C[m.role] || "#4b4b66";
                    return (
                      <div key={m._id} className="flex items-center gap-3 p-3 rounded-xl bg-[#f7f6fb] border border-[#ececf3]">
                        <div className="w-8 h-8 rounded-xl flex items-center justify-center text-[12px] font-extrabold text-white flex-shrink-0"
                          style={{ background: rc, fontFamily: "var(--font-display)" }}>
                          {m.userId?.name?.charAt(0) || "?"}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-[#16132e] truncate">{m.userId?.name || "Unknown"}</p>
                          <div className="flex items-center gap-1">
                            <p className="text-[12px] text-[#64647d] truncate" style={{ fontFamily: "var(--font-sans)" }}>{m.userId?.email || "—"}</p>
                            {m.userId?.email && <CopyBtn text={m.userId.email} />}
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1 flex-shrink-0">
                          <span className="text-[11.5px] px-2 py-0.5 rounded-full border font-bold"
                            style={{ color: rc, borderColor: `${rc}30`, background: `${rc}10`, fontFamily: "var(--font-sans)" }}>
                            {m.role}
                          </span>
                          <span className="text-[11.5px] text-[#dcdcea]" style={{ fontFamily: "var(--font-sans)" }}>
                            {m.userId?.status || "ACTIVE"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

/* ── Main AdminWorkspaces ───────────────────────────── */
const AdminWorkspaces = () => {
  const [workspaces, setWorkspaces] = useState([]);
  const [search, setSearch]         = useState("");
  const [page, setPage]             = useState(1);
  const [loading, setLoading]       = useState(false);
  const [selectedWs, setSelectedWs] = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);
  const [toast, setToast]           = useState(null);
  const LIMIT = 10;

  const showToast = (type, msg) => { setToast({ type, msg }); setTimeout(() => setToast(null), 3000); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/admin/workspaces`, { headers: headers() });
      const data = await res.json();
      setWorkspaces(data?.data || []);
    } catch {}
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id, confirmation) => {
    try {
      const res = await fetch(`${BASE}/api/admin/workspaces/${id}`, {
        method: "DELETE",
        headers: headers(),
        body: JSON.stringify({ confirmation }),
      });
      const data = await res.json();
      if (data.success) {
        showToast("success", "Workspace deleted.");
        setDeleteModal(null);
        setSelectedWs(null);
        load();
      } else {
        showToast("error", data.message || "Delete failed.");
      }
    } catch { showToast("error", "Delete failed."); }
  };

  const filtered = workspaces.filter(w =>
    !search ||
    w.name?.toLowerCase().includes(search.toLowerCase()) ||
    w.ownerId?.name?.toLowerCase().includes(search.toLowerCase()) ||
    w.ownerId?.email?.toLowerCase().includes(search.toLowerCase())
  );
  const totalPages = Math.ceil(filtered.length / LIMIT);
  const paged = filtered.slice((page - 1) * LIMIT, page * LIMIT);

  const VER_CFG = {
    VERIFIED: { color: "#1f9d83" },
    PENDING:  { color: "#e8912d" },
    REJECTED: { color: "#4b3fd6" },
  };

  return (
    <AdminLayout>
      <AnimatePresence>
        {toast && (
          <motion.div className="fixed top-20 right-6 z-[10000] px-4 py-3 rounded-xl border text-xs font-bold"
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            style={{ fontFamily: "var(--font-sans)", background: toast.type === "success" ? "#2bb89a15" : "#5b4be015", borderColor: toast.type === "success" ? "#2bb89a30" : "#5b4be030", color: toast.type === "success" ? "#2bb89a" : "#5b4be0" }}>
            {toast.type === "success" ? "✅" : "❌"} {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <p className="text-[12px] text-[#4b3fd6] mb-1" style={{ fontFamily: "var(--font-sans)" }}>Admin / Workspaces</p>
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>All Workspaces</h1>
            <div className="flex items-center gap-3">
              <span className="text-[12px] text-[#64647d] px-3 py-1.5 rounded-full border border-[#ececf3]"
                style={{ fontFamily: "var(--font-sans)" }}>{workspaces.length} total</span>
              <RefreshButton onClick={load} />
            </div>
          </div>
        </motion.div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64647d]" />
          <input className="w-full bg-[#f7f6fb] border border-[#ececf3] rounded-xl pl-9 pr-4 py-2.5 text-[#16132e] placeholder:text-[#dcdcea] focus:outline-none focus:border-[#5b4be044] text-sm"
            style={{ fontFamily: "var(--font-sans)" }}
            placeholder="Search by workspace name, owner name or email..."
            value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>

        {/* Table */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="rounded-2xl border border-[#ececf3] bg-[#ffffff] overflow-hidden"
          style={{ boxShadow: "0 4px 24px #16132e18" }}>

          {/* Table header */}
          <div className="grid grid-cols-[2fr_2fr_1fr_1fr_1fr_auto] gap-3 px-5 py-3 border-b border-[#ececf3] text-[12px] text-[#64647d]"
            style={{ fontFamily: "var(--font-sans)" }}>
            <span>Workspace</span>
            <span>Owner</span>
            <span>Verification</span>
            <span>Members</span>
            <span>Projects</span>
            <span>Actions</span>
          </div>

          {loading && paged.length === 0 ? (
            <div className="flex justify-center py-16">
              <OrbitSpinner size={44} />
            </div>
          ) : paged.length === 0 ? (
            <div className="text-center py-16">
              <Building2 className="w-10 h-10 text-[#dcdcea] mx-auto mb-3" />
              <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>No workspaces found</p>
            </div>
          ) : (
            paged.map((ws, i) => {
              const verColor = VER_CFG[ws.ownerId?.verificationStatus]?.color || "#e8912d";
              return (
                <motion.div key={ws._id}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                  className="grid grid-cols-[2fr_2fr_1fr_1fr_1fr_auto] gap-3 items-center px-5 py-4 border-b border-[#ececf3]/50 last:border-0 hover:bg-[#16132e04] transition-colors">

                  {/* Workspace */}
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#5b4be0] to-[#5a4fc4] flex items-center justify-center text-[12px] font-extrabold text-white flex-shrink-0"
                      style={{ fontFamily: "var(--font-display)" }}>{ws.name?.charAt(0)}</div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#16132e] truncate">{ws.name}</p>
                      <p className="text-[11.5px] text-[#dcdcea] truncate" style={{ fontFamily: "var(--font-sans)" }}>
                        {ws.createdAt ? new Date(ws.createdAt).toLocaleDateString() : "—"}
                      </p>
                    </div>
                  </div>

                  {/* Owner */}
                  <div className="min-w-0">
                    <p className="text-xs text-[#4b4b66] font-bold truncate">{ws.ownerId?.name || "—"}</p>
                    <p className="text-[12px] text-[#64647d] truncate" style={{ fontFamily: "var(--font-sans)" }}>
                      {ws.ownerId?.email || "—"}
                    </p>
                  </div>

                  {/* Verification */}
                  <span className="text-[11.5px] px-2 py-0.5 rounded-full border font-bold w-fit"
                    style={{ color: verColor, borderColor: `${verColor}30`, background: `${verColor}10`, fontFamily: "var(--font-sans)" }}>
                    {ws.ownerId?.verificationStatus || "PENDING"}
                  </span>

                  {/* Members count */}
                  <div className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#64647d]" />
                    <span className="text-[12px] text-[#4b4b66] font-bold">{ws.memberCount ?? "—"}</span>
                  </div>

                  {/* Projects count */}
                  <div className="flex items-center gap-1.5">
                    <FolderKanban className="w-3.5 h-3.5 text-[#64647d]" />
                    <span className="text-[12px] text-[#4b4b66] font-bold">{ws.projectCount ?? "—"}</span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}
                      onClick={() => setSelectedWs(ws)}
                      className="px-3 py-1.5 rounded-xl border border-[#0e9ec230] text-[#0b7a99] hover:bg-[#0e9ec210] transition-all text-[12px] font-bold"
                      style={{ fontFamily: "var(--font-sans)" }}>
                      Details
                    </motion.button>
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                      onClick={() => setDeleteModal(ws)}
                      className="w-7 h-7 rounded-xl border border-[#ececf3] flex items-center justify-center text-[#64647d] hover:text-[#4b3fd6] hover:border-[#5b4be033] transition-all">
                      <Trash2 className="w-3.5 h-3.5" />
                    </motion.button>
                  </div>
                </motion.div>
              );
            })
          )}
        </motion.div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-5">
            <motion.button whileTap={{ scale: 0.95 }} onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="w-8 h-8 rounded-xl border border-[#ececf3] flex items-center justify-center text-[#64647d] hover:text-[#0b7a99] disabled:opacity-30 transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </motion.button>
            <span className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>{page} / {totalPages}</span>
            <motion.button whileTap={{ scale: 0.95 }} onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="w-8 h-8 rounded-xl border border-[#ececf3] flex items-center justify-center text-[#64647d] hover:text-[#0b7a99] disabled:opacity-30 transition-colors">
              <ChevronRight className="w-4 h-4" />
            </motion.button>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedWs && (
          <DetailModal
            ws={selectedWs}
            onClose={() => setSelectedWs(null)}
            onDelete={(ws) => { setSelectedWs(null); setDeleteModal(ws); }}
          />
        )}
      </AnimatePresence>

      {/* Delete Confirm */}
      <AnimatePresence>
        {deleteModal && (
          <TypedDeleteModal
            title="Delete Workspace"
            itemName={deleteModal.name}
            description={`Permanently delete "${deleteModal.name}"? All projects, analytics data, members, and workspace notifications will be removed.`}
            deleting={loading}
            onCancel={() => setDeleteModal(null)}
            onConfirm={(confirmation) => handleDelete(deleteModal._id, confirmation)}
          />
        )}
      </AnimatePresence>
    </AdminLayout>
  );
};

export default AdminWorkspaces;
