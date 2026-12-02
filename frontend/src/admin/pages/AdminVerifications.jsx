// src/admin/pages/AdminVerifications.jsx
// Backend: GET /api/verification/requests
//          PATCH /api/verification/requests/:id/review
//          Also: PATCH /api/admin/users/:id/verify (direct user verification)
import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, XCircle, Clock, Eye, RefreshCw, Building2, Mail, Calendar, FileText } from "lucide-react";
import AdminLayout from "../components/AdminLayout";
import { useAdminApi } from "../hooks/useAdminApi";
import RefreshButton from "../../components/ui/RefreshButton";
import { OrbitSpinner } from "../../components/ui/InsightLoader";

const STATUS_CFG = {
  VERIFIED: { color: "#1f9d83", icon: CheckCircle2, label: "Verified" },
  PENDING:  { color: "#e8912d", icon: Clock,        label: "Pending"  },
  REJECTED: { color: "#4b3fd6", icon: XCircle,      label: "Rejected" },
};

const DetailModal = ({ item, onClose, onUpdate }) => {
  const [status, setStatus] = useState(item.verificationStatus || "PENDING");
  const [note, setNote]     = useState("");
  const [saving, setSaving] = useState(false);

  return (
    <motion.div className="fixed inset-0 z-[9999] flex items-center justify-center px-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-[#16132e]/45" onClick={onClose} />
      <motion.div className="relative w-full max-w-lg rounded-2xl border border-[#ececf3] bg-[#ffffff] p-6 overflow-hidden"
        initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
        style={{ boxShadow: "0 0 80px #16132e2b" }}>
        <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-[#5b4be0] via-[#5a4fc4] to-[#0e9ec2] opacity-60" />

        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="text-[12px] text-[#e8912d] mb-1" style={{ fontFamily: "var(--font-sans)" }}>
              Verification Review
            </p>
            <h3 className="text-base font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>
              {item.name || "Unknown"}
            </h3>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-xl border border-[#ececf3] flex items-center justify-center text-[#64647d] hover:text-[#4b4b66] transition-colors">
            <XCircle className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-5">
          {[
            { icon: Mail,     label: "Email",        value: item.email },
            { icon: Building2,label: "Company",      value: item.companyName || "—" },
            { icon: Calendar, label: "Joined",       value: item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "—" },
            { icon: FileText, label: "Current Status",value: item.verificationStatus || "PENDING" },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="p-3 rounded-xl bg-[#f7f6fb] border border-[#ececf3]">
              <div className="flex items-center gap-1.5 mb-1">
                <Icon className="w-3 h-3 text-[#64647d]" />
                <p className="text-[11.5px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>{label}</p>
              </div>
              <p className="text-xs text-[#16132e] font-bold truncate" style={{ fontFamily: "var(--font-sans)" }}>{value}</p>
            </div>
          ))}
        </div>

        {/* Status selector */}
        <div className="mb-4">
          <label className="block text-[12px] text-[#64647d] mb-2" style={{ fontFamily: "var(--font-sans)" }}>
            Set Verification Status
          </label>
          <div className="flex gap-2">
            {Object.entries(STATUS_CFG).map(([key, { color, label }]) => (
              <button key={key} onClick={() => setStatus(key)}
                className="flex-1 py-2.5 rounded-xl text-[12px] font-bold border transition-all"
                style={{ borderColor: status === key ? `${color}60` : "#ececf3", background: status === key ? `${color}18` : "transparent", color: status === key ? color : "#64647d", fontFamily: "var(--font-sans)" }}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Note */}
        <div className="mb-5">
          <label className="block text-[12px] text-[#64647d] mb-2" style={{ fontFamily: "var(--font-sans)" }}>
            Note (optional)
          </label>
          <textarea
            className="w-full bg-[#f7f6fb] border border-[#ececf3] rounded-xl px-3 py-2.5 text-[#4b4b66] placeholder:text-[#dcdcea] focus:outline-none focus:border-[#5b4be044] text-xs resize-none"
            style={{ fontFamily: "var(--font-sans)" }}
            rows={3}
            placeholder="Reason for rejection or approval note..."
            value={note}
            onChange={e => setNote(e.target.value)}
          />
        </div>

        <div className="flex gap-3">
          <button onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-[#ececf3] text-[#4b4b66] text-xs"
            style={{ fontFamily: "var(--font-sans)" }}>Cancel</button>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            onClick={async () => { setSaving(true); await onUpdate(item._id, status, note); setSaving(false); }}
            disabled={saving}
            className="flex-1 py-2.5 rounded-xl font-bold text-xs disabled:opacity-50"
            style={{ background: STATUS_CFG[status]?.color, color: "#ffffff", fontFamily: "var(--font-sans)" }}>
            {saving ? "Saving..." : `Mark ${STATUS_CFG[status]?.label}`}
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};

const AdminVerifications = () => {
  const { getUsers, updateVerificationStatus, loading } = useAdminApi();
  const [allUsers, setAllUsers] = useState([]);
  const [filter, setFilter]     = useState("PENDING");
  const [selected, setSelected] = useState(null);
  const [toast, setToast]       = useState(null);

  const showToast = (type, msg) => { setToast({ type, msg }); setTimeout(() => setToast(null), 3000); };

  const load = useCallback(async () => {
    try {
      const res = await getUsers();
      const users = res?.data || (Array.isArray(res) ? res : []);
      // Only organizers have verification status
      setAllUsers(users.filter(u => u.role === "ORGANIZER"));
    } catch {}
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = filter ? allUsers.filter(u => u.verificationStatus === filter) : allUsers;

  const handleUpdate = async (id, verificationStatus, note) => {
    try {
      // PATCH /api/admin/users/:id/verify
      await updateVerificationStatus(id, verificationStatus);
      showToast("success", `Status set to ${verificationStatus}!`);
      setSelected(null);
      load();
    } catch { showToast("error", "Update failed."); }
  };

  const counts = { PENDING: 0, VERIFIED: 0, REJECTED: 0 };
  allUsers.forEach(u => { if (counts[u.verificationStatus] !== undefined) counts[u.verificationStatus]++; });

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
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <p className="text-[12px] text-[#4b3fd6] mb-1" style={{ fontFamily: "var(--font-sans)" }}>Admin / Verifications</p>
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>Organization Verifications</h1>
            <RefreshButton onClick={load} />
          </div>
        </motion.div>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {[
            { key: "PENDING",  color: "#e8912d", label: `Pending (${counts.PENDING})` },
            { key: "VERIFIED", color: "#1f9d83", label: `Verified (${counts.VERIFIED})` },
            { key: "REJECTED", color: "#4b3fd6", label: `Rejected (${counts.REJECTED})` },
            { key: "",         color: "#4b4b66", label: `All (${allUsers.length})` },
          ].map(({ key, color, label }) => (
            <button key={key} onClick={() => setFilter(key)}
              className="px-4 py-2 rounded-xl text-[12px] font-bold border transition-all"
              style={{ borderColor: filter === key ? `${color}50` : "#ececf3", background: filter === key ? `${color}15` : "transparent", color: filter === key ? color : "#64647d", fontFamily: "var(--font-sans)" }}>
              {label}
            </button>
          ))}
        </div>

        {/* Table */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="rounded-2xl border border-[#ececf3] bg-[#ffffff] overflow-hidden">
          <div className="grid grid-cols-[2fr_2fr_1fr_1fr_auto] gap-4 px-5 py-3 border-b border-[#ececf3] text-[12px] text-[#64647d]"
            style={{ fontFamily: "var(--font-sans)" }}>
            <span>Organization</span><span>Email</span><span>Joined</span><span>Status</span><span>Review</span>
          </div>

          {loading && filtered.length === 0 ? (
            <div className="flex items-center justify-center py-16">
              <OrbitSpinner size={44} />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <CheckCircle2 className="w-8 h-8 text-[#1f9d83] mx-auto mb-3 opacity-40" />
              <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                No {filter || ""} verifications
              </p>
            </div>
          ) : (
            filtered.map((item, i) => {
              const cfg = STATUS_CFG[item.verificationStatus] || STATUS_CFG.PENDING;
              const StatusIcon = cfg.icon;
              return (
                <motion.div key={item._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                  className="grid grid-cols-[2fr_2fr_1fr_1fr_auto] gap-4 items-center px-5 py-4 border-b border-[#ececf3]/50 last:border-0 hover:bg-[#16132e04] transition-colors">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#7b72d4] to-[#5a4fc4] flex items-center justify-center text-[12px] font-extrabold text-white flex-shrink-0"
                      style={{ fontFamily: "var(--font-display)" }}>{item.name?.charAt(0) || "O"}</div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#16132e] truncate">{item.name}</p>
                      <p className="text-[12px] text-[#64647d] truncate" style={{ fontFamily: "var(--font-sans)" }}>{item.companyName || "No company"}</p>
                    </div>
                  </div>
                  <span className="text-[12px] text-[#64647d] truncate" style={{ fontFamily: "var(--font-sans)" }}>{item.email}</span>
                  <span className="text-[12px] text-[#dcdcea]" style={{ fontFamily: "var(--font-sans)" }}>
                    {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "—"}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <StatusIcon className="w-3.5 h-3.5" style={{ color: cfg.color }} />
                    <span className="text-[12px] font-bold" style={{ color: cfg.color, fontFamily: "var(--font-sans)" }}>{cfg.label}</span>
                  </div>
                  <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setSelected(item)}
                    className="w-8 h-8 rounded-xl border border-[#ececf3] flex items-center justify-center text-[#64647d] hover:text-[#e8912d] hover:border-[#e8912d33] transition-all">
                    <Eye className="w-3.5 h-3.5" />
                  </motion.button>
                </motion.div>
              );
            })
          )}
        </motion.div>
      </div>

      <AnimatePresence>
        {selected && <DetailModal item={selected} onClose={() => setSelected(null)} onUpdate={handleUpdate} />}
      </AnimatePresence>
    </AdminLayout>
  );
};

export default AdminVerifications;