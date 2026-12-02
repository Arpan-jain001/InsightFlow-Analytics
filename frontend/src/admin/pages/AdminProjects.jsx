// src/admin/pages/AdminProjects.jsx
import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FolderKanban, Trash2, RefreshCw, Search,
  ChevronLeft, ChevronRight, Building2, Mail,
  Calendar, Globe, Copy, Check, X, Shield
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
const ProjectDetailModal = ({ proj, onClose, onDelete }) => {
  // workspaceId may already be populated from list fetch
  const ws = proj.workspaceId;
  const owner = ws?.ownerId;

  return (
    <motion.div className="fixed inset-0 z-[9999] flex items-center justify-center px-4 py-6"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-[#16132e]/45" onClick={onClose} />
      <motion.div className="relative w-full max-w-2xl rounded-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
        initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
        style={{ background: "linear-gradient(135deg,#ffffff,#ffffff)", border: "1px solid #0e9ec222", boxShadow: "0 0 80px #0e9ec208, 0 20px 80px #16132e2b" }}>
        <div className="h-[2px] bg-gradient-to-r from-[#0e9ec2] via-[#2bb89a] to-[#7b72d4]" />

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#ececf3]">
          <div>
            <p className="text-[12px] text-[#0b7a99] mb-0.5" style={{ fontFamily: "var(--font-sans)" }}>Project Details</p>
            <h2 className="text-base font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>{proj.name}</h2>
          </div>
          <div className="flex items-center gap-2">
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => onDelete(proj)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#5b4be030] text-[#4b3fd6] hover:bg-[#5b4be010] transition-all text-[12px] font-bold"
              style={{ fontFamily: "var(--font-sans)" }}>
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </motion.button>
            <button onClick={onClose} className="w-8 h-8 rounded-xl border border-[#ececf3] flex items-center justify-center text-[#64647d] hover:text-[#4b4b66] transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5">

          {/* ── Project Info ── */}
          <section>
            <p className="text-[12px] text-[#0b7a99] mb-3 flex items-center gap-2"
              style={{ fontFamily: "var(--font-sans)" }}>
              <FolderKanban className="w-3.5 h-3.5" /> Project Info
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {[
                { label: "Project ID",   value: proj._id, copy: true },
                { label: "Project Name", value: proj.name },
                { label: "Status",       value: proj.status || "ACTIVE" },
                { label: "Created",      value: proj.createdAt ? new Date(proj.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—" },
                { label: "Workspace ID", value: ws?._id || "—", copy: !!ws?._id },
                { label: "Workspace",    value: ws?.name || "—" },
              ].map(({ label, value, copy }) => (
                <div key={label} className="p-3 rounded-xl bg-[#f7f6fb] border border-[#ececf3]">
                  <p className="text-[11.5px] text-[#64647d] mb-1" style={{ fontFamily: "var(--font-sans)" }}>{label}</p>
                  <div className="flex items-center gap-1">
                    <p className={`text-[12px] font-bold truncate ${value === "ACTIVE" ? "text-[#1f9d83]" : "text-[#16132e]"}`}
                      style={{ fontFamily: "var(--font-sans)" }}>{value || "—"}</p>
                    {copy && value !== "—" && <CopyBtn text={value} />}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ── Allowed Domains ── */}
          <section>
            <p className="text-[12px] text-[#7b72d4] mb-3 flex items-center gap-2"
              style={{ fontFamily: "var(--font-sans)" }}>
              <Globe className="w-3.5 h-3.5" /> Allowed Domains
            </p>
            <div className="p-4 rounded-xl bg-[#f7f6fb] border border-[#ececf3]">
              {proj.allowedDomains?.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {proj.allowedDomains.map(d => (
                    <div key={d} className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[#7b72d430] bg-[#7b72d410]">
                      <Globe className="w-3 h-3 text-[#7b72d4]" />
                      <span className="text-[12px] text-[#7b72d4] font-bold" style={{ fontFamily: "var(--font-sans)" }}>{d}</span>
                      <CopyBtn text={d} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[12px] text-[#64647d] flex items-center gap-2" style={{ fontFamily: "var(--font-sans)" }}>
                  <Globe className="w-3.5 h-3.5" /> All domains allowed (no restrictions)
                </p>
              )}
            </div>
          </section>

          {/* ── Workspace Owner ── */}
          <section>
            <p className="text-[12px] text-[#4b3fd6] mb-3 flex items-center gap-2"
              style={{ fontFamily: "var(--font-sans)" }}>
              <Shield className="w-3.5 h-3.5" /> Workspace Owner
            </p>
            {owner ? (
              <div className="rounded-2xl border border-[#ececf3] bg-[#f7f6fb] p-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#5b4be0] to-[#5a4fc4] flex items-center justify-center text-base font-extrabold text-white flex-shrink-0"
                    style={{ fontFamily: "var(--font-display)", boxShadow: "0 0 16px #5b4be033" }}>
                    {owner.name?.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-extrabold text-[#16132e] mb-2">{owner.name}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {[
                        { icon: Mail,     label: "Email",       value: owner.email, copy: true },
                        { icon: Building2,label: "Company",     value: owner.companyName || "—" },
                        { icon: Shield,   label: "Role",        value: owner.role },
                        { icon: Calendar, label: "Joined",      value: owner.createdAt ? new Date(owner.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—" },
                      ].map(({ icon: Icon, label, value, copy }) => (
                        <div key={label} className="flex items-center gap-2">
                          <Icon className="w-3 h-3 text-[#64647d] flex-shrink-0" />
                          <span className="text-[12px] text-[#64647d] flex-shrink-0" style={{ fontFamily: "var(--font-sans)" }}>{label}:</span>
                          <span className="text-[12px] text-[#4b4b66] truncate" style={{ fontFamily: "var(--font-sans)" }}>{value}</span>
                          {copy && value && value !== "—" && <CopyBtn text={value} />}
                        </div>
                      ))}
                    </div>
                    {/* Verification + Status badges */}
                    <div className="flex gap-2 mt-2 flex-wrap">
                      {owner.verificationStatus && (
                        <span className="text-[11.5px] px-2 py-0.5 rounded-full border font-bold"
                          style={{
                            color: owner.verificationStatus === "VERIFIED" ? "#2bb89a" : owner.verificationStatus === "REJECTED" ? "#5b4be0" : "#e8912d",
                            borderColor: owner.verificationStatus === "VERIFIED" ? "#2bb89a30" : owner.verificationStatus === "REJECTED" ? "#5b4be030" : "#e8912d30",
                            background: owner.verificationStatus === "VERIFIED" ? "#2bb89a10" : owner.verificationStatus === "REJECTED" ? "#5b4be010" : "#e8912d10",
                            fontFamily: "var(--font-sans)"
                          }}>
                          {owner.verificationStatus}
                        </span>
                      )}
                      {owner.status && (
                        <span className="text-[11.5px] px-2 py-0.5 rounded-full border font-bold"
                          style={{ color: owner.status === "ACTIVE" ? "#2bb89a" : "#5b4be0", borderColor: owner.status === "ACTIVE" ? "#2bb89a30" : "#5b4be030", background: owner.status === "ACTIVE" ? "#2bb89a10" : "#5b4be010", fontFamily: "var(--font-sans)" }}>
                          {owner.status}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#f7f6fb] border border-[#ececf3]">
                <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                  Owner info not available
                </p>
              </div>
            )}
          </section>

        </div>
      </motion.div>
    </motion.div>
  );
};

/* ── Main AdminProjects ─────────────────────────────── */
const AdminProjects = () => {
  const [projects, setProjects]     = useState([]);
  const [search, setSearch]         = useState("");
  const [page, setPage]             = useState(1);
  const [loading, setLoading]       = useState(false);
  const [selectedProj, setSelectedProj] = useState(null);
  const [deleteModal, setDeleteModal]   = useState(null);
  const [toast, setToast]           = useState(null);
  const LIMIT = 10;

  const showToast = (type, msg) => { setToast({ type, msg }); setTimeout(() => setToast(null), 3000); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/projects`, { headers: headers() });
      const data = await res.json();
      setProjects(data?.data || []);
    } catch {}
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id, confirmation) => {
    try {
      const res = await fetch(`${BASE}/api/projects/${id}`, {
        method: "DELETE",
        headers: headers(),
        body: JSON.stringify({ confirmation }),
      });
      const data = await res.json();
      if (data.success) {
        showToast("success", "Project deleted.");
        setDeleteModal(null);
        setSelectedProj(null);
        load();
      } else {
        showToast("error", data.message || "Delete failed.");
      }
    } catch { showToast("error", "Delete failed."); }
  };

  const filtered = projects.filter(p =>
    !search ||
    p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.workspaceId?.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.workspaceId?.ownerId?.email?.toLowerCase().includes(search.toLowerCase()) ||
    p.workspaceId?.ownerId?.name?.toLowerCase().includes(search.toLowerCase())
  );
  const totalPages = Math.ceil(filtered.length / LIMIT);
  const paged = filtered.slice((page - 1) * LIMIT, page * LIMIT);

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
          <p className="text-[12px] text-[#4b3fd6] mb-1" style={{ fontFamily: "var(--font-sans)" }}>Admin / Projects</p>
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>All Projects</h1>
            <div className="flex items-center gap-3">
              <span className="text-[12px] text-[#64647d] px-3 py-1.5 rounded-full border border-[#ececf3]"
                style={{ fontFamily: "var(--font-sans)" }}>{projects.length} total</span>
              <RefreshButton onClick={load} />
            </div>
          </div>
        </motion.div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64647d]" />
          <input className="w-full bg-[#f7f6fb] border border-[#ececf3] rounded-xl pl-9 pr-4 py-2.5 text-[#16132e] placeholder:text-[#dcdcea] focus:outline-none focus:border-[#5b4be044] text-sm"
            style={{ fontFamily: "var(--font-sans)" }}
            placeholder="Search by project name, workspace or owner..."
            value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>

        {/* Table */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="rounded-2xl border border-[#ececf3] bg-[#ffffff] overflow-hidden"
          style={{ boxShadow: "0 4px 24px #16132e18" }}>

          <div className="grid grid-cols-[2fr_2fr_2fr_1fr_auto] gap-3 px-5 py-3 border-b border-[#ececf3] text-[12px] text-[#64647d]"
            style={{ fontFamily: "var(--font-sans)" }}>
            <span>Project</span>
            <span>Workspace</span>
            <span>Owner</span>
            <span>Status</span>
            <span>Actions</span>
          </div>

          {loading && paged.length === 0 ? (
            <div className="flex justify-center py-16">
              <OrbitSpinner size={44} />
            </div>
          ) : paged.length === 0 ? (
            <div className="text-center py-16">
              <FolderKanban className="w-10 h-10 text-[#dcdcea] mx-auto mb-3" />
              <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>No projects found</p>
            </div>
          ) : (
            paged.map((proj, i) => {
              const ws    = proj.workspaceId;
              const owner = ws?.ownerId;
              return (
                <motion.div key={proj._id}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                  className="grid grid-cols-[2fr_2fr_2fr_1fr_auto] gap-3 items-center px-5 py-4 border-b border-[#ececf3]/50 last:border-0 hover:bg-[#16132e04] transition-colors">

                  {/* Project */}
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#0e9ec2] to-[#2bb89a] flex items-center justify-center text-[12px] font-extrabold text-white flex-shrink-0"
                      style={{ fontFamily: "var(--font-display)" }}>{proj.name?.charAt(0)}</div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#16132e] truncate">{proj.name}</p>
                      <p className="text-[11.5px] text-[#dcdcea] truncate" style={{ fontFamily: "var(--font-sans)" }}>
                        {proj.createdAt ? new Date(proj.createdAt).toLocaleDateString() : "—"}
                      </p>
                    </div>
                  </div>

                  {/* Workspace */}
                  <div className="min-w-0">
                    <p className="text-xs text-[#4b4b66] font-bold truncate">{ws?.name || "—"}</p>
                    {/* Domains */}
                    <div className="flex gap-1 mt-0.5 flex-wrap">
                      {proj.allowedDomains?.length > 0
                        ? proj.allowedDomains.slice(0, 2).map(d => (
                          <span key={d} className="text-[8px] px-1.5 py-0.5 rounded-full border border-[#7b72d420] bg-[#7b72d408] text-[#7b72d4]"
                            style={{ fontFamily: "var(--font-sans)" }}>{d}</span>
                        ))
                        : <span className="text-[11.5px] text-[#dcdcea]" style={{ fontFamily: "var(--font-sans)" }}>All domains</span>
                      }
                      {proj.allowedDomains?.length > 2 && (
                        <span className="text-[8px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>+{proj.allowedDomains.length - 2}</span>
                      )}
                    </div>
                  </div>

                  {/* Owner */}
                  <div className="min-w-0">
                    <p className="text-xs text-[#4b4b66] font-bold truncate">{owner?.name || "—"}</p>
                    <p className="text-[12px] text-[#64647d] truncate" style={{ fontFamily: "var(--font-sans)" }}>
                      {owner?.email || "—"}
                    </p>
                  </div>

                  {/* Status */}
                  <span className="text-[11.5px] px-2 py-0.5 rounded-full border font-bold w-fit"
                    style={{ color: proj.status === "ACTIVE" ? "#2bb89a" : "#e8912d", borderColor: proj.status === "ACTIVE" ? "#2bb89a30" : "#e8912d30", background: proj.status === "ACTIVE" ? "#2bb89a10" : "#e8912d10", fontFamily: "var(--font-sans)" }}>
                    {proj.status || "ACTIVE"}
                  </span>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}
                      onClick={() => setSelectedProj(proj)}
                      className="px-3 py-1.5 rounded-xl border border-[#0e9ec230] text-[#0b7a99] hover:bg-[#0e9ec210] transition-all text-[12px] font-bold"
                      style={{ fontFamily: "var(--font-sans)" }}>
                      Details
                    </motion.button>
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                      onClick={() => setDeleteModal(proj)}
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
        {selectedProj && (
          <ProjectDetailModal
            proj={selectedProj}
            onClose={() => setSelectedProj(null)}
            onDelete={(p) => { setSelectedProj(null); setDeleteModal(p); }}
          />
        )}
      </AnimatePresence>

      {/* Delete Confirm */}
      <AnimatePresence>
        {deleteModal && (
          <TypedDeleteModal
            title="Delete Project"
            itemName={deleteModal.name}
            description={`Delete "${deleteModal.name}" permanently? All analytics data for this project will be lost.`}
            deleting={loading}
            onCancel={() => setDeleteModal(null)}
            onConfirm={(confirmation) => handleDelete(deleteModal._id, confirmation)}
          />
        )}
      </AnimatePresence>
    </AdminLayout>
  );
};

export default AdminProjects;
