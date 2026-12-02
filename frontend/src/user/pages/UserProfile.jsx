// src/user/pages/UserProfile.jsx
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Save, Mail, Calendar, Shield } from "lucide-react";
import UserLayout from "../components/UserLayout";
import { useUserApi } from "../hooks/useUserApi";

const UserProfile = () => {
  const { getProfile, updateProfile, loading } = useUserApi();
  const [profile, setProfile] = useState(null);
  const [form, setForm]       = useState({ name: "" });
  const [saving, setSaving]   = useState(false);
  const [toast, setToast]     = useState(null);

  const showToast = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getProfile();
        const u = res?.data || res;
        setProfile(u);
        setForm({ name: u?.name || "" });
      } catch {}
    };
    load();
  }, []);

  const handleSave = async () => {
    if (!form.name.trim()) { showToast("error", "Name required."); return; }
    setSaving(true);
    try {
      await updateProfile({ name: form.name });
      setProfile(p => ({ ...p, name: form.name }));
      showToast("success", "Profile updated!");
    } catch (e) {
      showToast("error", e.message || "Update failed.");
    } finally { setSaving(false); }
  };

  const STATUS_COLORS = { ACTIVE: "#3b82f6", SUSPENDED: "#e8912d", BANNED: "#e5484d" };
  const sc = STATUS_COLORS[profile?.status] || "#3b82f6";

  return (
    <UserLayout>
      <AnimatePresence>
        {toast && (
          <motion.div
            className="fixed top-20 right-6 z-[10000] px-4 py-3 rounded-xl border text-xs font-bold"
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            style={{
              fontFamily: "var(--font-sans)",
              background: toast.type === "success" ? "#3b82f615" : "#e5484d15",
              borderColor: toast.type === "success" ? "#3b82f630" : "#e5484d30",
              color: toast.type === "success" ? "#3b82f6" : "#e5484d",
            }}>
            {toast.type === "success" ? "✅" : "❌"} {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-xl mx-auto px-4 sm:px-6 py-8">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <p className="text-[12px] text-[#0b7f72] mb-1"
            style={{ fontFamily: "var(--font-sans)" }}>User / Profile</p>
          <h1 className="text-2xl font-extrabold text-[#16132e]"
            style={{ fontFamily: "var(--font-display)" }}>My Profile</h1>
        </motion.div>

        {/* Avatar card */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-[#ececf3] bg-[#ffffff] p-6 mb-4 relative overflow-hidden"
          style={{ boxShadow: "0 4px 24px #16132e18" }}>
          <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-[#0fa594] via-[#3b82f6] to-transparent opacity-60" />
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-extrabold text-white flex-shrink-0"
              style={{ background: "linear-gradient(135deg,#0fa594,#3b82f6)", fontFamily: "var(--font-display)", boxShadow: "0 0 24px #0fa59444" }}>
              {profile?.name?.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-base font-extrabold text-[#16132e] mb-0.5">{profile?.name}</p>
              <p className="text-[12px] text-[#64647d] truncate" style={{ fontFamily: "var(--font-sans)" }}>{profile?.email}</p>
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                <span className="flex items-center gap-1.5 text-[12px] font-bold"
                  style={{ color: sc, fontFamily: "var(--font-sans)" }}>
                  <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: sc }} />
                  {profile?.status || "Active"}
                </span>
                <span className="text-[12px] text-[#0b7f72] font-bold"
                  style={{ fontFamily: "var(--font-sans)" }}>USER</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Edit form */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="rounded-2xl border border-[#ececf3] bg-[#ffffff] overflow-hidden"
          style={{ boxShadow: "0 4px 24px #16132e18" }}>
          <div className="flex items-center gap-3 px-5 py-4 border-b border-[#ececf3]">
            <div className="w-8 h-8 rounded-xl bg-[#0fa59415] border border-[#0fa59430] flex items-center justify-center">
              <User className="w-4 h-4 text-[#0b7f72]" />
            </div>
            <p className="text-xs font-extrabold text-[#16132e] tracking-wide"
              style={{ fontFamily: "var(--font-display)" }}>Edit Profile</p>
          </div>
          <div className="p-5 space-y-4">
            {/* Name */}
            <div>
              <label className="block text-[12px] text-[#64647d] mb-2"
                style={{ fontFamily: "var(--font-sans)" }}>Full Name</label>
              <input
                className="w-full bg-[#f7f6fb] border border-[#ececf3] rounded-xl px-4 py-3 text-[#16132e] placeholder:text-[#dcdcea] focus:outline-none focus:border-[#0fa59444] text-sm"
                style={{ fontFamily: "var(--font-sans)" }}
                placeholder="Your name"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>

            {/* Email — readonly */}
            <div>
              <label className="block text-[12px] text-[#64647d] mb-2"
                style={{ fontFamily: "var(--font-sans)" }}>Email</label>
              <div className="flex items-center gap-3 bg-[#f7f6fb] border border-[#ececf3]/50 rounded-xl px-4 py-3">
                <Mail className="w-3.5 h-3.5 text-[#64647d] flex-shrink-0" />
                <span className="text-sm text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                  {profile?.email}
                </span>
              </div>
            </div>

            {/* Joined */}
            <div>
              <label className="block text-[12px] text-[#64647d] mb-2"
                style={{ fontFamily: "var(--font-sans)" }}>Member Since</label>
              <div className="flex items-center gap-3 bg-[#f7f6fb] border border-[#ececf3]/50 rounded-xl px-4 py-3">
                <Calendar className="w-3.5 h-3.5 text-[#64647d] flex-shrink-0" />
                <span className="text-sm text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                  {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "—"}
                </span>
              </div>
            </div>

            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={handleSave} disabled={saving || loading}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs text-white disabled:opacity-50"
              style={{ background: "#0fa594", fontFamily: "var(--font-sans)" }}>
              <Save className="w-3.5 h-3.5" />{saving ? "Saving..." : "Save Changes"}
            </motion.button>
          </div>
        </motion.div>
      </div>
    </UserLayout>
  );
};

export default UserProfile;