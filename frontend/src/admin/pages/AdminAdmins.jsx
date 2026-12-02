// src/admin/pages/AdminAdmins.jsx
import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UserPlus, Trash2, Shield, Eye, EyeOff, X, RefreshCw, UserMinus, AlertTriangle } from "lucide-react";
import AdminLayout from "../components/AdminLayout";
import { useAdminApi } from "../hooks/useAdminApi";
import TypedDeleteModal from "../../components/TypedDeleteModal";
import RefreshButton from "../../components/ui/RefreshButton";
import { OrbitSpinner } from "../../components/ui/InsightLoader";

/* ── Toast ── */
const Toast = ({ toast }) => {
  if (!toast) return null;
  return (
    <motion.div className="fixed top-20 right-6 z-[10000] px-4 py-3 rounded-xl border text-xs font-bold"
      initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
      style={{ fontFamily: "var(--font-sans)", background: toast.type === "success" ? "#2bb89a15" : "#5b4be015", borderColor: toast.type === "success" ? "#2bb89a30" : "#5b4be030", color: toast.type === "success" ? "#2bb89a" : "#5b4be0" }}>
      {toast.type === "success" ? "✅" : "❌"} {toast.msg}
    </motion.div>
  );
};

/* ── Create Admin Modal ── */
const CreateAdminModal = ({ onClose, onCreate }) => {
  const [form, setForm]         = useState({ name: "", email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [saving, setSaving]     = useState(false);
  const [err, setErr]           = useState("");

  const handleCreate = async () => {
    if (!form.name || !form.email || !form.password) { setErr("All fields required."); return; }
    if (form.password.length < 8) { setErr("Password must be 8+ characters."); return; }
    setSaving(true);
    try { await onCreate(form); onClose(); }
    catch (e) { setErr(e.message || "Failed to create admin."); }
    finally { setSaving(false); }
  };

  return (
    <motion.div className="fixed inset-0 z-[9999] flex items-center justify-center px-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-[#16132e]/45" onClick={onClose} />
      <motion.div className="relative w-full max-w-md rounded-2xl overflow-hidden"
        initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
        style={{ background: "linear-gradient(135deg,#f7f6fb,#ffffff)", border: "1px solid #5b4be022", boxShadow: "0 0 60px #5b4be008, 0 20px 60px #16132e2b" }}>
        <div className="h-[2px] bg-gradient-to-r from-[#5b4be0] via-[#5a4fc4] to-transparent" />
        <div className="p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-[12px] text-[#4b3fd6] mb-1" style={{ fontFamily: "var(--font-sans)" }}>Create New</p>
              <h3 className="text-base font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>Admin Account</h3>
            </div>
            <button onClick={onClose} className="w-8 h-8 rounded-xl border border-[#ececf3] flex items-center justify-center text-[#64647d] hover:text-[#4b4b66] transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>

          {err && (
            <div className="mb-4 px-3 py-2.5 rounded-xl border border-[#5b4be030] bg-[#5b4be008] text-[12px] text-[#4b3fd6]"
              style={{ fontFamily: "var(--font-sans)" }}>❌ {err}</div>
          )}

          {/* Info note */}
          <div className="mb-4 p-3 rounded-xl border border-[#2bb89a20] bg-[#2bb89a08] flex items-start gap-2">
            <Shield className="w-3.5 h-3.5 text-[#1f9d83] flex-shrink-0 mt-0.5" />
            <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
              Credentials will be emailed to the new admin automatically.
            </p>
          </div>

          <div className="space-y-4">
            {[
              { name: "name",  label: "Full Name", placeholder: "Admin Name",      type: "text" },
              { name: "email", label: "Email",     placeholder: "admin@email.com", type: "email" },
            ].map(({ name, label, placeholder, type }) => (
              <div key={name}>
                <label className="block text-[12px] text-[#64647d] mb-2"
                  style={{ fontFamily: "var(--font-sans)" }}>{label}</label>
                <input type={type} placeholder={placeholder}
                  className="w-full bg-[#f7f6fb] border border-[#ececf3] rounded-xl px-4 py-3 text-[#16132e] placeholder:text-[#dcdcea] focus:outline-none focus:border-[#5b4be044] text-sm"
                  style={{ fontFamily: "var(--font-sans)" }}
                  value={form[name]}
                  onChange={e => { setForm(f => ({ ...f, [name]: e.target.value })); setErr(""); }} />
              </div>
            ))}

            <div>
              <label className="block text-[12px] text-[#64647d] mb-2"
                style={{ fontFamily: "var(--font-sans)" }}>Password</label>
              <div className="relative">
                <input type={showPass ? "text" : "password"} placeholder="Min 8 characters"
                  className="w-full bg-[#f7f6fb] border border-[#ececf3] rounded-xl px-4 py-3 text-[#16132e] placeholder:text-[#dcdcea] focus:outline-none focus:border-[#5b4be044] text-sm pr-10"
                  style={{ fontFamily: "var(--font-sans)" }}
                  value={form.password}
                  onChange={e => { setForm(f => ({ ...f, password: e.target.value })); setErr(""); }} />
                <button type="button" onClick={() => setShowPass(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64647d] hover:text-[#4b4b66] transition-colors">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-[#ececf3] text-[#4b4b66] text-xs"
              style={{ fontFamily: "var(--font-sans)" }}>Cancel</button>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={handleCreate} disabled={saving}
              className="flex-1 py-2.5 rounded-xl font-bold text-xs text-white disabled:opacity-50"
              style={{ background: "#5b4be0", fontFamily: "var(--font-sans)" }}>
              {saving ? "Creating..." : "Create & Send Email"}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

/* ── Remove Admin Modal (with reason) ── */
const RemoveAdminModal = ({ admin, onClose, onConfirm }) => {
  const [reason, setReason]   = useState("");
  const [removing, setRemoving] = useState(false);

  const handleRemove = async () => {
    setRemoving(true);
    try { await onConfirm(admin._id, reason.trim()); onClose(); }
    catch {}
    finally { setRemoving(false); }
  };

  return (
    <motion.div className="fixed inset-0 z-[9999] flex items-center justify-center px-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-[#16132e]/45" onClick={onClose} />
      <motion.div className="relative w-full max-w-sm rounded-2xl overflow-hidden"
        initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
        style={{ background: "linear-gradient(135deg,#f7f6fb,#ffffff)", border: "1px solid #e8912d22", boxShadow: "0 0 60px #16132e2b" }}>
        <div className="h-[2px] bg-gradient-to-r from-[#e8912d] via-[#5b4be0] to-transparent" />
        <div className="p-6">
          <div className="w-12 h-12 rounded-2xl bg-[#e8912d0a] border border-[#e8912d30] flex items-center justify-center mx-auto mb-4">
            <UserMinus className="w-5 h-5 text-[#e8912d]" />
          </div>
          <h3 className="text-sm font-extrabold text-[#16132e] mb-1 text-center"
            style={{ fontFamily: "var(--font-display)" }}>Remove Admin</h3>
          <p className="text-[12px] text-[#64647d] text-center mb-4"
            style={{ fontFamily: "var(--font-sans)" }}>
            Remove admin privileges from <span className="text-[#e8912d]">"{admin.name}"</span>?
            They'll become a regular USER and receive an email notification.
          </p>

          {/* Reason box */}
          <div className="mb-4">
            <label className="block text-[12px] text-[#64647d] mb-2"
              style={{ fontFamily: "var(--font-sans)" }}>
              Reason <span className="text-[#dcdcea]">(optional — included in email)</span>
            </label>
            <textarea rows={3}
              className="w-full bg-[#f7f6fb] border border-[#ececf3] rounded-xl px-3 py-2.5 text-[#16132e] placeholder:text-[#dcdcea] focus:outline-none focus:border-[#e8912d44] text-xs resize-none"
              style={{ fontFamily: "var(--font-sans)" }}
              placeholder="e.g. Role restructuring, inactive account, policy violation..."
              value={reason}
              onChange={e => setReason(e.target.value)}
            />
          </div>

          {/* Warning */}
          <div className="flex items-start gap-2 p-2.5 rounded-xl bg-[#e8912d08] border border-[#e8912d20] mb-5">
            <AlertTriangle className="w-3.5 h-3.5 text-[#e8912d] flex-shrink-0 mt-0.5" />
            <p className="text-[12px] text-[#e8912d]" style={{ fontFamily: "var(--font-sans)" }}>
              Account will not be deleted — only admin role removed.
            </p>
          </div>

          <div className="flex gap-3">
            <button onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-[#ececf3] text-[#4b4b66] text-xs"
              style={{ fontFamily: "var(--font-sans)" }}>Cancel</button>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={handleRemove} disabled={removing}
              className="flex-1 py-2.5 rounded-xl font-bold text-xs text-white disabled:opacity-50"
              style={{ background: "#e8912d", fontFamily: "var(--font-sans)" }}>
              {removing ? "Removing..." : "Remove Admin"}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

/* ── Main AdminAdmins ── */
const AdminAdmins = () => {
  const { getAdmins, createAdmin, deleteAdmin, removeAdmin, loading } = useAdminApi();
  const [admins, setAdmins]           = useState([]);
  const [showCreate, setShowCreate]   = useState(false);
  const [removeModal, setRemoveModal] = useState(null); // remove privileges
  const [deleteModal, setDeleteModal] = useState(null); // hard delete
  const [toast, setToast]             = useState(null);

  const showToast = (type, msg) => { setToast({ type, msg }); setTimeout(() => setToast(null), 3000); };

  const load = useCallback(async () => {
    try {
      const res = await getAdmins();
      setAdmins(res?.data || []);
    } catch {}
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (form) => {
    await createAdmin(form);
    showToast("success", `Admin created! Credentials sent to ${form.email}`);
    load();
  };

  const handleRemove = async (id, reason) => {
    try {
      await removeAdmin(id, reason);
      showToast("success", "Admin privileges removed. Email sent.");
      load();
    } catch (e) { showToast("error", e.message || "Failed to remove admin."); }
  };

  const handleDelete = async (id, confirmation) => {
    try {
      await deleteAdmin(id, confirmation);
      setDeleteModal(null);
      showToast("success", "Admin account deleted.");
      load();
    } catch (e) { showToast("error", e.message || "Failed to delete."); }
  };

  return (
    <AdminLayout>
      <AnimatePresence>
        {toast && <Toast toast={toast} />}
      </AnimatePresence>

      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-8">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <p className="text-[12px] text-[#4b3fd6] mb-1"
            style={{ fontFamily: "var(--font-sans)" }}>Admin / Admins</p>
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-extrabold text-[#16132e]"
              style={{ fontFamily: "var(--font-display)" }}>Admin Management</h1>
            <div className="flex gap-2">
              <RefreshButton onClick={load} />
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                onClick={() => setShowCreate(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-white font-bold text-xs"
                style={{ background: "#5b4be0", fontFamily: "var(--font-sans)" }}>
                <UserPlus className="w-3.5 h-3.5" /> New Admin
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Info banner */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
          className="mb-6 p-4 rounded-xl border border-[#e8912d30] bg-[#e8912d08] flex items-start gap-3">
          <Shield className="w-4 h-4 text-[#e8912d] flex-shrink-0 mt-0.5" />
          <p className="text-[12px] text-[#4b4b66] leading-relaxed" style={{ fontFamily: "var(--font-sans)" }}>
            Admin accounts have full platform access. New admin receives credentials via email automatically.
            Use <span className="text-[#e8912d]">Remove Admin</span> to revoke privileges (keeps account) or
            <span className="text-[#4b3fd6]"> Delete</span> to permanently remove the account.
          </p>
        </motion.div>

        {/* Table */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="rounded-2xl border border-[#ececf3] bg-[#ffffff] overflow-hidden"
          style={{ boxShadow: "0 4px 24px #16132e18" }}>
          <div className="h-[1.5px]" style={{ background: "linear-gradient(90deg,#5b4be0,#5a4fc4,transparent)" }} />

          <div className="grid grid-cols-[2fr_2fr_1fr_auto] gap-4 px-5 py-3 border-b border-[#ececf3] text-[12px] text-[#64647d]"
            style={{ fontFamily: "var(--font-sans)" }}>
            <span>Admin</span><span>Email</span><span>Created</span><span>Actions</span>
          </div>

          {loading && admins.length === 0 ? (
            <div className="flex items-center justify-center py-16">
              <OrbitSpinner size={44} />
            </div>
          ) : admins.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-[12px] text-[#64647d]"
                style={{ fontFamily: "var(--font-sans)" }}>No admins found</p>
            </div>
          ) : (
            admins.map((admin, i) => (
              <motion.div key={admin._id}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                className="grid grid-cols-[2fr_2fr_1fr_auto] gap-4 items-center px-5 py-4 border-b border-[#ececf3]/50 last:border-0 hover:bg-[#16132e04] transition-colors">

                {/* Name */}
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#5b4be0] to-[#5a4fc4] flex items-center justify-center text-[12px] font-extrabold text-white flex-shrink-0"
                    style={{ fontFamily: "var(--font-display)", boxShadow: "0 0 12px #5b4be033" }}>
                    {admin.name?.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#16132e] truncate">{admin.name}</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#5b4be0]" />
                      <span className="text-[11.5px] text-[#4b3fd6]"
                        style={{ fontFamily: "var(--font-sans)" }}>Super Admin</span>
                    </div>
                  </div>
                </div>

                {/* Email */}
                <span className="text-[12px] text-[#64647d] truncate"
                  style={{ fontFamily: "var(--font-sans)" }}>{admin.email}</span>

                {/* Date */}
                <span className="text-[12px] text-[#dcdcea]"
                  style={{ fontFamily: "var(--font-sans)" }}>
                  {admin.createdAt ? new Date(admin.createdAt).toLocaleDateString() : "—"}
                </span>

                {/* Actions — Remove + Delete */}
                <div className="flex items-center gap-1.5">
                  {/* Remove admin privileges */}
                  <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}
                    onClick={() => setRemoveModal(admin)}
                    title="Remove admin privileges"
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-[#e8912d30] text-[#e8912d] hover:bg-[#e8912d10] transition-all text-[11.5px] font-bold"
                    style={{ fontFamily: "var(--font-sans)" }}>
                    <UserMinus className="w-3 h-3" /> Remove
                  </motion.button>

                  {/* Hard delete */}
                  <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                    onClick={() => setDeleteModal(admin)}
                    title="Delete account permanently"
                    className="w-7 h-7 rounded-xl border border-[#ececf3] flex items-center justify-center text-[#64647d] hover:text-[#4b3fd6] hover:border-[#5b4be033] transition-all">
                    <Trash2 className="w-3.5 h-3.5" />
                  </motion.button>
                </div>
              </motion.div>
            ))
          )}
        </motion.div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showCreate && (
          <CreateAdminModal onClose={() => setShowCreate(false)} onCreate={handleCreate} />
        )}
        {removeModal && (
          <RemoveAdminModal
            admin={removeModal}
            onClose={() => setRemoveModal(null)}
            onConfirm={handleRemove}
          />
        )}
        {deleteModal && (
          <TypedDeleteModal
            title="Delete Admin"
            itemName={deleteModal.name}
            description={`Permanently delete "${deleteModal.name}"? Their account and owned data will be removed forever.`}
            deleting={loading}
            onCancel={() => setDeleteModal(null)}
            onConfirm={(confirmation) => handleDelete(deleteModal._id, confirmation)}
          />
        )}
      </AnimatePresence>
    </AdminLayout>
  );
};

export default AdminAdmins;
