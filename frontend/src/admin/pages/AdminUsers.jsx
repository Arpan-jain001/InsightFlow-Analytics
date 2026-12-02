// src/admin/pages/AdminUsers.jsx
// Backend: GET /api/admin/users | DELETE /api/admin/users/:id
//          PATCH /api/admin/users/:id/status | PATCH /api/admin/users/:id/verify
// Note: Shows ALL users by default, can filter by role
import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Trash2, UserCog, X, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";
import AdminLayout from "../components/AdminLayout";
import { useAdminApi } from "../hooks/useAdminApi";
import TypedDeleteModal from "../../components/TypedDeleteModal";
import RefreshButton from "../../components/ui/RefreshButton";
import { OrbitSpinner } from "../../components/ui/InsightLoader";

const ROLE_CFG = {
  SUPER_ADMIN: { color: "#4b3fd6", label: "Admin",     bg: "#5b4be0" },
  ORGANIZER:   { color: "#7b72d4", label: "Organizer", bg: "#7b72d4" },
  USER:        { color: "#0b7a99", label: "User",      bg: "#0e9ec2" },
};

const RoleBadge = ({ role }) => {
  const { color, label } = ROLE_CFG[role] || { color: "#4b4b66", label: role };
  return <span className="text-[11.5px] px-2 py-0.5 rounded-full border font-bold"
    style={{ color, borderColor: `${color}30`, background: `${color}10`, fontFamily: "var(--font-sans)" }}>{label}</span>;
};

const StatusBadge = ({ status }) => {
  const m = { ACTIVE: "#2bb89a", SUSPENDED: "#e8912d", BANNED: "#5b4be0" };
  const c = m[status] || "#4b4b66";
  return <span className="text-[11.5px] px-2 py-0.5 rounded-full border font-bold"
    style={{ color: c, borderColor: `${c}30`, background: `${c}10`, fontFamily: "var(--font-sans)" }}>{status}</span>;
};

const VerBadge = ({ status }) => {
  if (!status || status === "NONE") return <span className="text-[12px] text-[#dcdcea]">—</span>;
  const m = { VERIFIED: "#2bb89a", PENDING: "#e8912d", REJECTED: "#5b4be0" };
  const c = m[status] || "#4b4b66";
  return <span className="text-[11.5px] px-2 py-0.5 rounded-full border font-bold"
    style={{ color: c, borderColor: `${c}30`, background: `${c}10`, fontFamily: "var(--font-sans)" }}>{status}</span>;
};

// Edit Modal
const EditModal = ({ user, onClose, onSave }) => {
  const [status, setStatus]       = useState(user.status || "ACTIVE");
  const [verStatus, setVerStatus] = useState(user.verificationStatus || "PENDING");
  const [saving, setSaving]       = useState(false);

  return (
    <motion.div className="fixed inset-0 z-[9999] flex items-center justify-center px-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-[#16132e]/45" onClick={onClose} />
      <motion.div className="relative w-full max-w-md rounded-2xl border border-[#ececf3] bg-[#ffffff] p-6"
        initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
        style={{ boxShadow: "0 0 60px #16132e2b" }}>
        <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-[#5b4be0] to-[#5a4fc4] opacity-60" />

        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>Edit User</h3>
          <button onClick={onClose} className="text-[#64647d] hover:text-[#4b4b66]"><X className="w-4 h-4" /></button>
        </div>

        {/* User info */}
        <div className="flex items-center gap-3 p-3 rounded-xl bg-[#f7f6fb] border border-[#ececf3] mb-5">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-extrabold text-white flex-shrink-0"
            style={{ background: ROLE_CFG[user.role]?.bg || "#0e9ec2", fontFamily: "var(--font-display)" }}>
            {user.name?.charAt(0)}
          </div>
          <div>
            <p className="text-xs font-bold text-[#16132e]">{user.name}</p>
            <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
              {user.email} · <span style={{ color: ROLE_CFG[user.role]?.color || "#4b4b66" }}>{user.role}</span>
            </p>
          </div>
        </div>

        {/* Account Status */}
        <div className="mb-4">
          <label className="block text-[12px] text-[#64647d] mb-2" style={{ fontFamily: "var(--font-sans)" }}>Account Status</label>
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

        {/* Verification — only for ORGANIZER */}
        {user.role === "ORGANIZER" && (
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
        )}

        <div className="flex gap-3 mt-2">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-[#ececf3] text-[#4b4b66] text-xs"
            style={{ fontFamily: "var(--font-sans)" }}>Cancel</button>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            onClick={async () => { setSaving(true); await onSave(user._id, status, verStatus); setSaving(false); }}
            disabled={saving}
            className="flex-1 py-2.5 rounded-xl bg-[#0e9ec2] text-white font-bold text-xs disabled:opacity-50"
            style={{ fontFamily: "var(--font-sans)" }}>{saving ? "Saving..." : "Save Changes"}</motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};

const AdminUsers = () => {
  const { getUsers, deleteUser, updateUserStatus, updateVerificationStatus, loading } = useAdminApi();
  const [allUsers, setAllUsers]   = useState([]);
  const [search, setSearch]       = useState("");
  const [roleFilter, setRoleFilter] = useState("USER"); // ✅ Default to USER only
  const [page, setPage]           = useState(1);
  const [editUser, setEditUser]   = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);
  const [toast, setToast]         = useState(null);
  const LIMIT = 12;

  const showToast = (type, msg) => { setToast({ type, msg }); setTimeout(() => setToast(null), 3000); };

  const load = useCallback(async () => {
    try {
      const res = await getUsers();
      setAllUsers(res?.data || (Array.isArray(res) ? res : []));
    } catch {}
  }, []);

  useEffect(() => { load(); }, [load]);

  // ✅ Client-side filter
  const filtered = allUsers.filter(u => {
    const matchSearch = !search ||
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase());
    const matchRole = !roleFilter || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const totalPages = Math.ceil(filtered.length / LIMIT);
  const paged = filtered.slice((page - 1) * LIMIT, page * LIMIT);

  // Count per role
  const counts = { USER: 0, ORGANIZER: 0, SUPER_ADMIN: 0 };
  allUsers.forEach(u => { if (counts[u.role] !== undefined) counts[u.role]++; });

  const handleSave = async (id, status, verificationStatus) => {
    try {
      await updateUserStatus(id, status);
      const user = allUsers.find(u => u._id === id);
      if (user?.role === "ORGANIZER") await updateVerificationStatus(id, verificationStatus);
      showToast("success", "User updated!");
      setEditUser(null);
      load();
    } catch { showToast("error", "Update failed."); }
  };

  const handleDelete = async (id, confirmation) => {
    try {
      await deleteUser(id, confirmation);
      showToast("success", "User deleted.");
      setDeleteModal(null);
      load();
    } catch { showToast("error", "Delete failed."); }
  };

  const ROLE_TABS = [
    { key: "USER",        label: `Users (${counts.USER})`,       color: "#0b7a99" },
    { key: "ORGANIZER",   label: `Organizers (${counts.ORGANIZER})`, color: "#7b72d4" },
    { key: "SUPER_ADMIN", label: `Admins (${counts.SUPER_ADMIN})`,   color: "#4b3fd6" },
    { key: "",            label: `All (${allUsers.length})`,         color: "#4b4b66" },
  ];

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
          <p className="text-[12px] text-[#4b3fd6] mb-1" style={{ fontFamily: "var(--font-sans)" }}>Admin / Users</p>
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>User Management</h1>
            <RefreshButton onClick={load} />
          </div>
        </motion.div>

        {/* ✅ Role Tabs */}
        <div className="flex gap-2 mb-4 flex-wrap">
          {ROLE_TABS.map(({ key, label, color }) => (
            <button key={key} onClick={() => { setRoleFilter(key); setPage(1); }}
              className="px-4 py-2 rounded-xl text-[12px] font-bold border transition-all"
              style={{ borderColor: roleFilter === key ? `${color}50` : "#ececf3", background: roleFilter === key ? `${color}15` : "transparent", color: roleFilter === key ? color : "#64647d", fontFamily: "var(--font-sans)" }}>
              {label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64647d]" />
          <input className="w-full bg-[#f7f6fb] border border-[#ececf3] rounded-xl pl-9 pr-4 py-2.5 text-[#16132e] placeholder:text-[#dcdcea] focus:outline-none focus:border-[#5b4be044] text-sm"
            style={{ fontFamily: "var(--font-sans)" }}
            placeholder="Search name or email..."
            value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>

        {/* Table */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="rounded-2xl border border-[#ececf3] bg-[#ffffff] overflow-hidden">
          <div className="grid grid-cols-[2fr_2fr_1fr_1fr_1fr_auto] gap-3 px-5 py-3 border-b border-[#ececf3] text-[12px] text-[#64647d]"
            style={{ fontFamily: "var(--font-sans)" }}>
            <span>User</span><span>Email</span><span>Role</span><span>Status</span><span>Verification</span><span>Actions</span>
          </div>

          {loading && paged.length === 0 ? (
            <div className="flex items-center justify-center py-16">
              <OrbitSpinner size={44} />
            </div>
          ) : paged.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>No users found</p>
            </div>
          ) : (
            paged.map((u, i) => (
              <motion.div key={u._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                className="grid grid-cols-[2fr_2fr_1fr_1fr_1fr_auto] gap-3 items-center px-5 py-3.5 border-b border-[#ececf3]/50 last:border-0 hover:bg-[#16132e04] transition-colors">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center text-[12px] font-extrabold text-white flex-shrink-0"
                    style={{ background: ROLE_CFG[u.role]?.bg || "#0e9ec2", fontFamily: "var(--font-display)" }}>
                    {u.name?.charAt(0)}
                  </div>
                  <span className="text-xs text-[#16132e] font-bold truncate">{u.name}</span>
                </div>
                <span className="text-[12px] text-[#64647d] truncate" style={{ fontFamily: "var(--font-sans)" }}>{u.email}</span>
                <RoleBadge role={u.role} />
                <StatusBadge status={u.status} />
                {/* Verification only meaningful for ORGANIZER */}
                <div>
                  {u.role === "ORGANIZER"
                    ? <VerBadge status={u.verificationStatus} />
                    : <span className="text-[12px] text-[#dcdcea]">—</span>
                  }
                </div>
                <div className="flex items-center gap-2">
                  <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setEditUser(u)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center border border-[#ececf3] text-[#64647d] hover:text-[#0b7a99] hover:border-[#0e9ec233] transition-all">
                    <UserCog className="w-3.5 h-3.5" />
                  </motion.button>
                  <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setDeleteModal(u)}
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

      <AnimatePresence>
        {editUser && <EditModal user={editUser} onClose={() => setEditUser(null)} onSave={handleSave} />}
        {deleteModal && (
          <TypedDeleteModal
            title="Delete User"
            itemName={deleteModal.name}
            description={`Permanently delete "${deleteModal.name}"? This action cannot be undone.`}
            deleting={loading}
            onCancel={() => setDeleteModal(null)}
            onConfirm={(confirmation) => handleDelete(deleteModal._id, confirmation)}
          />
        )}
      </AnimatePresence>
    </AdminLayout>
  );
};

export default AdminUsers;
