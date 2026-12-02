// src/admin/pages/AdminOrganizations.jsx
// Organizations = Users with role=ORGANIZER
// Backend: GET /api/admin/users (filter client-side by role=ORGANIZER)
//          PATCH /api/admin/users/:id/status
//          PATCH /api/admin/users/:id/verify
//          DELETE /api/admin/users/:id
import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Building2, Trash2, RefreshCw, Search, ChevronLeft, ChevronRight, UserCog, X, CheckCircle2, Clock, XCircle } from "lucide-react";
import AdminLayout from "../components/AdminLayout";
import { useAdminApi } from "../hooks/useAdminApi";
import TypedDeleteModal from "../../components/TypedDeleteModal";
import RefreshButton from "../../components/ui/RefreshButton";
import { OrbitSpinner } from "../../components/ui/InsightLoader";

const VER_CFG = {
  VERIFIED: { color: "#1f9d83", label: "Verified" },
  PENDING:  { color: "#e8912d", label: "Pending"  },
  REJECTED: { color: "#4b3fd6", label: "Rejected" },
};

const StatusBadge = ({ status }) => {
  const m = { ACTIVE: "#2bb89a", SUSPENDED: "#e8912d", BANNED: "#5b4be0" };
  const c = m[status] || "#4b4b66";
  return <span className="text-[11.5px] px-2 py-0.5 rounded-full border font-bold"
    style={{ color: c, borderColor: `${c}30`, background: `${c}10`, fontFamily: "var(--font-sans)" }}>{status}</span>;
};

const VerBadge = ({ status }) => {
  const cfg = VER_CFG[status] || { color: "#4b4b66", label: status || "PENDING" };
  return <span className="text-[11.5px] px-2 py-0.5 rounded-full border font-bold"
    style={{ color: cfg.color, borderColor: `${cfg.color}30`, background: `${cfg.color}10`, fontFamily: "var(--font-sans)" }}>{cfg.label}</span>;
};

// Edit Modal for Org
const EditOrgModal = ({ org, onClose, onSave }) => {
  const [status, setStatus]   = useState(org.status || "ACTIVE");
  const [verStatus, setVerStatus] = useState(org.verificationStatus || "PENDING");
  const [saving, setSaving]   = useState(false);

  return (
    <motion.div className="fixed inset-0 z-[9999] flex items-center justify-center px-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-[#16132e]/45" onClick={onClose} />
      <motion.div className="relative w-full max-w-md rounded-2xl border border-[#ececf3] bg-[#ffffff] p-6"
        initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
        style={{ boxShadow: "0 0 60px #16132e2b" }}>
        <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-[#7b72d4] via-[#5b4be0] to-transparent opacity-60" />

        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>
            Edit Organization
          </h3>
          <button onClick={onClose} className="text-[#64647d] hover:text-[#4b4b66]"><X className="w-4 h-4" /></button>
        </div>

        {/* Org info */}
        <div className="flex items-center gap-3 p-3 rounded-xl bg-[#f7f6fb] border border-[#ececf3] mb-5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7b72d4] to-[#5a4fc4] flex items-center justify-center text-xs font-extrabold text-white flex-shrink-0"
            style={{ fontFamily: "var(--font-display)" }}>{org.name?.charAt(0)}</div>
          <div>
            <p className="text-xs font-bold text-[#16132e]">{org.name}</p>
            <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
              {org.companyName || "No company"} · {org.email}
            </p>
          </div>
        </div>

        {/* Account Status */}
        <div className="mb-4">
          <label className="block text-[12px] text-[#64647d] mb-2" style={{ fontFamily: "var(--font-sans)" }}>
            Account Status
          </label>
          <div className="flex gap-2">
            {[{ v: "ACTIVE", c: "#2bb89a" }, { v: "SUSPENDED", c: "#e8912d" }, { v: "BANNED", c: "#5b4be0" }].map(({ v, c }) => (
              <button key={v} onClick={() => setStatus(v)}
                className="flex-1 py-2 rounded-xl text-[12px] font-bold border transition-all"
                style={{ borderColor: status === v ? `${c}50` : "#ececf3", background: status === v ? `${c}15` : "transparent", color: status === v ? c : "#64647d", fontFamily: "var(--font-sans)" }}>
                {v}
              </button>
            ))}
          </div>
        </div>

        {/* Verification Status */}
        <div className="mb-5">
          <label className="block text-[12px] text-[#64647d] mb-2" style={{ fontFamily: "var(--font-sans)" }}>
            Verification Status
          </label>
          <div className="flex gap-2">
            {[{ v: "VERIFIED", c: "#2bb89a" }, { v: "PENDING", c: "#e8912d" }, { v: "REJECTED", c: "#5b4be0" }].map(({ v, c }) => (
              <button key={v} onClick={() => setVerStatus(v)}
                className="flex-1 py-2 rounded-xl text-[12px] font-bold border transition-all"
                style={{ borderColor: verStatus === v ? `${c}50` : "#ececf3", background: verStatus === v ? `${c}15` : "transparent", color: verStatus === v ? c : "#64647d", fontFamily: "var(--font-sans)" }}>
                {v}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <button onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-[#ececf3] text-[#4b4b66] text-xs"
            style={{ fontFamily: "var(--font-sans)" }}>Cancel</button>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            onClick={async () => { setSaving(true); await onSave(org._id, status, verStatus); setSaving(false); }}
            disabled={saving}
            className="flex-1 py-2.5 rounded-xl bg-[#7b72d4] text-white font-bold text-xs disabled:opacity-50"
            style={{ fontFamily: "var(--font-sans)" }}>{saving ? "Saving..." : "Save Changes"}</motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};

const AdminOrganizations = () => {
  const { getUsers, updateUserStatus, updateVerificationStatus, deleteUser, loading } = useAdminApi();
  const [allOrgs, setAllOrgs]   = useState([]);
  const [search, setSearch]     = useState("");
  const [verFilter, setVerFilter] = useState("");
  const [page, setPage]         = useState(1);
  const [editOrg, setEditOrg]   = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);
  const [toast, setToast]       = useState(null);
  const LIMIT = 10;

  const showToast = (type, msg) => { setToast({ type, msg }); setTimeout(() => setToast(null), 3000); };

  const load = useCallback(async () => {
    try {
      const res = await getUsers();
      const users = res?.data || (Array.isArray(res) ? res : []);
      // ✅ Only ORGANIZER role users
      setAllOrgs(users.filter(u => u.role === "ORGANIZER"));
    } catch {}
  }, []);

  useEffect(() => { load(); }, [load]);

  // Client-side filter
  const filtered = allOrgs.filter(o => {
    const matchSearch = !search ||
      o.name?.toLowerCase().includes(search.toLowerCase()) ||
      o.email?.toLowerCase().includes(search.toLowerCase()) ||
      o.companyName?.toLowerCase().includes(search.toLowerCase());
    const matchVer = !verFilter || o.verificationStatus === verFilter;
    return matchSearch && matchVer;
  });

  const totalPages = Math.ceil(filtered.length / LIMIT);
  const paged = filtered.slice((page - 1) * LIMIT, page * LIMIT);

  const handleSave = async (id, status, verificationStatus) => {
    try {
      await updateUserStatus(id, status);
      await updateVerificationStatus(id, verificationStatus);
      showToast("success", "Organization updated!");
      setEditOrg(null);
      load();
    } catch { showToast("error", "Update failed."); }
  };

  const handleDelete = async (id, confirmation) => {
    try {
      await deleteUser(id, confirmation);
      showToast("success", "Organization deleted.");
      setDeleteModal(null);
      load();
    } catch { showToast("error", "Delete failed."); }
  };

  // Count by verificationStatus
  const counts = { VERIFIED: 0, PENDING: 0, REJECTED: 0 };
  allOrgs.forEach(o => { if (counts[o.verificationStatus] !== undefined) counts[o.verificationStatus]++; });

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
          <p className="text-[12px] text-[#4b3fd6] mb-1" style={{ fontFamily: "var(--font-sans)" }}>Admin / Organizations</p>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>
                Organizations
              </h1>
              <p className="text-[12px] text-[#64647d] mt-0.5" style={{ fontFamily: "var(--font-sans)" }}>
                All users with ORGANIZER role — {allOrgs.length} total
              </p>
            </div>
            <RefreshButton onClick={load} />
          </div>
        </motion.div>

        {/* Summary cards */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: "Verified",  count: counts.VERIFIED,  color: "#1f9d83", icon: CheckCircle2 },
            { label: "Pending",   count: counts.PENDING,   color: "#e8912d", icon: Clock },
            { label: "Rejected",  count: counts.REJECTED,  color: "#4b3fd6", icon: XCircle },
          ].map(({ label, count, color, icon: Icon }) => (
            <div key={label} className="rounded-2xl border border-[#ececf3] bg-[#ffffff] p-4 flex items-center gap-3"
              style={{ boxShadow: "0 4px 24px #16132e13" }}>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
                <Icon className="w-4 h-4" style={{ color }} />
              </div>
              <div>
                <p className="text-xl font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>{count}</p>
                <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>{label}</p>
              </div>
            </div>
          ))}
        </motion.div>

        {/* Search + filter */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64647d]" />
            <input
              className="w-full bg-[#f7f6fb] border border-[#ececf3] rounded-xl pl-9 pr-4 py-2.5 text-[#16132e] placeholder:text-[#dcdcea] focus:outline-none focus:border-[#7b72d444] text-sm"
              style={{ fontFamily: "var(--font-sans)" }}
              placeholder="Search name, email or company..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <div className="flex gap-2">
            {["", "PENDING", "VERIFIED", "REJECTED"].map(v => {
              const cfg = { PENDING: "#e8912d", VERIFIED: "#2bb89a", REJECTED: "#5b4be0", "": "#4b4b66" };
              const c = cfg[v];
              return (
                <button key={v} onClick={() => { setVerFilter(v); setPage(1); }}
                  className="px-3 py-2.5 rounded-xl text-[12px] font-bold border transition-all"
                  style={{ borderColor: verFilter === v ? `${c}50` : "#ececf3", background: verFilter === v ? `${c}15` : "transparent", color: verFilter === v ? c : "#64647d", fontFamily: "var(--font-sans)" }}>
                  {v || "All"}
                </button>
              );
            })}
          </div>
        </div>

        {/* Table */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="rounded-2xl border border-[#ececf3] bg-[#ffffff] overflow-hidden">
          {/* Header */}
          <div className="grid grid-cols-[2fr_1.5fr_1.5fr_1fr_1fr_auto] gap-3 px-5 py-3 border-b border-[#ececf3] text-[12px] text-[#64647d]"
            style={{ fontFamily: "var(--font-sans)" }}>
            <span>Organization</span>
            <span>Email</span>
            <span>Company</span>
            <span>Status</span>
            <span>Verification</span>
            <span>Actions</span>
          </div>

          {loading && paged.length === 0 ? (
            <div className="flex items-center justify-center py-16">
              <OrbitSpinner size={44} />
            </div>
          ) : paged.length === 0 ? (
            <div className="text-center py-16">
              <Building2 className="w-8 h-8 text-[#dcdcea] mx-auto mb-3" />
              <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                No organizations found
              </p>
            </div>
          ) : (
            paged.map((org, i) => (
              <motion.div key={org._id}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                className="grid grid-cols-[2fr_1.5fr_1.5fr_1fr_1fr_auto] gap-3 items-center px-5 py-3.5 border-b border-[#ececf3]/50 last:border-0 hover:bg-[#16132e04] transition-colors">

                {/* Name */}
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#7b72d4] to-[#5a4fc4] flex items-center justify-center text-[12px] font-extrabold text-white flex-shrink-0"
                    style={{ fontFamily: "var(--font-display)" }}>
                    {org.name?.charAt(0)}
                  </div>
                  <p className="text-xs font-bold text-[#16132e] truncate">{org.name}</p>
                </div>

                {/* Email */}
                <span className="text-[12px] text-[#64647d] truncate" style={{ fontFamily: "var(--font-sans)" }}>{org.email}</span>

                {/* Company */}
                <span className="text-[12px] text-[#4b4b66] truncate" style={{ fontFamily: "var(--font-sans)" }}>
                  {org.companyName || <span className="text-[#dcdcea]">—</span>}
                </span>

                {/* Account status */}
                <StatusBadge status={org.status} />

                {/* Verification status */}
                <VerBadge status={org.verificationStatus} />

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                    onClick={() => setEditOrg(org)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center border border-[#ececf3] text-[#64647d] hover:text-[#7b72d4] hover:border-[#7b72d433] transition-all">
                    <UserCog className="w-3.5 h-3.5" />
                  </motion.button>
                  <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                    onClick={() => setDeleteModal(org)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center border border-[#ececf3] text-[#64647d] hover:text-[#4b3fd6] hover:border-[#5b4be033] transition-all">
                    <Trash2 className="w-3.5 h-3.5" />
                  </motion.button>
                </div>
              </motion.div>
            ))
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

      {/* Modals */}
      <AnimatePresence>
        {editOrg && <EditOrgModal org={editOrg} onClose={() => setEditOrg(null)} onSave={handleSave} />}
        {deleteModal && (
          <TypedDeleteModal
            title="Delete Organization"
            itemName={deleteModal.name}
            description={`Permanently delete organizer "${deleteModal.name}" and the data they own? This action cannot be undone.`}
            deleting={loading}
            onCancel={() => setDeleteModal(null)}
            onConfirm={(confirmation) => handleDelete(deleteModal._id, confirmation)}
          />
        )}
      </AnimatePresence>
    </AdminLayout>
  );
};

export default AdminOrganizations;
