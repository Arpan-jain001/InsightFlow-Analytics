import { useEffect, useMemo, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Send, RefreshCw, X, Users, Building2, Globe, Trash2, Search, UserCircle2 } from "lucide-react";
import AdminLayout from "../components/AdminLayout";
import { useAdminApi } from "../hooks/useAdminApi";
import RefreshButton from "../../components/ui/RefreshButton";
import { OrbitSpinner } from "../../components/ui/InsightLoader";

const TARGET_OPTIONS = [
  { value: "ALL", label: "Global", icon: Globe, desc: "Send to everyone on the platform." },
  { value: "USER", label: "Specific User", icon: Users, desc: "Choose one user from all platform accounts." },
  { value: "WORKSPACE", label: "Workspace", icon: Building2, desc: "Send to all members inside one workspace." },
];

const AdminNotifications = () => {
  const { getNotifications, sendNotification, deleteNotification, getUsers, getOrganizations, loading } = useAdminApi();
  const [notifs, setNotifs] = useState([]);
  const [showCompose, setShowCompose] = useState(false);
  const [toast, setToast] = useState(null);
  const [sending, setSending] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [users, setUsers] = useState([]);
  const [workspaces, setWorkspaces] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    title: "",
    message: "",
    target: "ALL",
    targetUser: "",
    targetWorkspace: "",
  });

  const showToast = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3000);
  };

  const load = useCallback(async () => {
    try {
      const [notificationsRes, usersRes, workspaceRes] = await Promise.all([
        getNotifications(),
        getUsers(),
        getOrganizations(),
      ]);
      setNotifs(notificationsRes?.data || []);
      setUsers(usersRes?.data || []);
      setWorkspaces(workspaceRes?.data || []);
    } catch {}
  }, [getNotifications, getOrganizations, getUsers]);

  useEffect(() => {
    load();
  }, [load]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter((user) =>
      [user.name, user.email, user.role].filter(Boolean).some((value) => String(value).toLowerCase().includes(q))
    );
  }, [search, users]);

  const selectedTarget = TARGET_OPTIONS.find((option) => option.value === form.target);

  const handleSend = async () => {
    if (!form.title.trim() || !form.message.trim()) {
      showToast("error", "Title and message are required.");
      return;
    }
    if (form.target === "USER" && !form.targetUser) {
      showToast("error", "Choose a user first.");
      return;
    }
    if (form.target === "WORKSPACE" && !form.targetWorkspace) {
      showToast("error", "Choose a workspace first.");
      return;
    }

    setSending(true);
    try {
      await sendNotification(form);
      showToast("success", "Notification sent successfully.");
      setForm({ title: "", message: "", target: "ALL", targetUser: "", targetWorkspace: "" });
      setSearch("");
      setShowCompose(false);
      load();
    } catch (error) {
      showToast("error", error.message || "Failed to send notification.");
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      const res = await deleteNotification(id);
      showToast("success", res?.message || "Notification deleted.");
      load();
    } catch (error) {
      showToast("error", error.message || "Failed to delete notification.");
    } finally {
      setDeletingId(null);
    }
  };

  const getAudienceLabel = (notification) => {
    if (notification.type === "USER") {
      return notification.targetUser?.name || notification.targetUser?.email || "Specific user";
    }
    if (notification.type === "WORKSPACE") {
      return notification.targetWorkspace?.name || "Workspace";
    }
    return "Global audience";
  };

  return (
    <AdminLayout>
      <AnimatePresence>
        {toast && (
          <motion.div
            className="fixed top-20 right-6 z-[10000] px-4 py-3 rounded-xl border text-xs font-bold"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{
              fontFamily: "var(--font-sans)",
              background: toast.type === "success" ? "#2bb89a15" : "#5b4be015",
              borderColor: toast.type === "success" ? "#2bb89a30" : "#5b4be030",
              color: toast.type === "success" ? "#2bb89a" : "#5b4be0",
            }}
          >
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-8">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <p className="text-[12px] text-[#4b3fd6] mb-1" style={{ fontFamily: "var(--font-sans)" }}>
            Admin / Notifications
          </p>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-2xl font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>
                Notification Control Center
              </h1>
              <p className="text-[12px] text-[#64647d] mt-1" style={{ fontFamily: "var(--font-sans)" }}>
                Send announcements globally, to a specific user, or to an entire workspace from one place.
              </p>
            </div>
            <div className="flex gap-2">
              <RefreshButton onClick={load} />
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setShowCompose(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#5b4be0] text-white font-bold text-xs"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                <Send className="w-3.5 h-3.5" /> Compose
              </motion.button>
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-[1.2fr_2fr] gap-6 mb-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-[#ececf3] bg-[#ffffff] p-5">
            <p className="text-[12px] text-[#0b7a99] mb-1" style={{ fontFamily: "var(--font-sans)" }}>
              Delivery Modes
            </p>
            <h2 className="text-sm font-extrabold text-[#16132e] mb-4" style={{ fontFamily: "var(--font-display)" }}>
              Available Targets
            </h2>
            <div className="space-y-3">
              {TARGET_OPTIONS.map((option) => (
                <div key={option.value} className="rounded-xl border border-[#ececf3] bg-[#f7f6fb] p-3">
                  <div className="flex items-center gap-2 mb-1.5">
                    <option.icon className="w-4 h-4 text-[#4b3fd6]" />
                    <p className="text-xs font-bold text-[#16132e]">{option.label}</p>
                  </div>
                  <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                    {option.desc}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="rounded-2xl border border-[#ececf3] bg-[#ffffff] p-5">
            <p className="text-[12px] text-[#1f9d83] mb-1" style={{ fontFamily: "var(--font-sans)" }}>
              Live Stats
            </p>
            <h2 className="text-sm font-extrabold text-[#16132e] mb-4" style={{ fontFamily: "var(--font-display)" }}>
              Notification Reach
            </h2>
            <div className="grid sm:grid-cols-3 gap-3">
              {[
                { label: "Platform Users", value: users.length, color: "#0b7a99" },
                { label: "Workspaces", value: workspaces.length, color: "#7b72d4" },
                { label: "Sent Notifications", value: notifs.length, color: "#1f9d83" },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-[#ececf3] bg-[#f7f6fb] p-4">
                  <p className="text-xl font-extrabold mb-0.5" style={{ color: item.color, fontFamily: "var(--font-display)" }}>
                    {item.value}
                  </p>
                  <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="rounded-2xl border border-[#ececf3] bg-[#ffffff] overflow-hidden">
          {loading && notifs.length === 0 ? (
            <div className="flex items-center justify-center py-16">
              <OrbitSpinner size={44} />
            </div>
          ) : notifs.length === 0 ? (
            <div className="text-center py-16">
              <Bell className="w-8 h-8 text-[#dcdcea] mx-auto mb-3" />
              <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                No notifications yet
              </p>
            </div>
          ) : (
            notifs.map((notification, index) => (
              <motion.div key={notification._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.04 }} className="flex items-start gap-4 px-5 py-4 border-b border-[#ececf3]/50 last:border-0 hover:bg-[#16132e04] transition-colors">
                <div className="w-9 h-9 rounded-xl bg-[#5b4be015] border border-[#5b4be025] flex items-center justify-center flex-shrink-0">
                  <Bell className="w-4 h-4 text-[#4b3fd6]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <p className="text-xs font-bold text-[#16132e]">{notification.title}</p>
                    <span className="text-[11.5px] px-2 py-0.5 rounded-full border border-[#0e9ec220] bg-[#0e9ec208] text-[#0b7a99]" style={{ fontFamily: "var(--font-sans)" }}>
                      {notification.type}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#64647d] leading-relaxed" style={{ fontFamily: "var(--font-sans)" }}>
                    {notification.message}
                  </p>
                  <div className="flex items-center gap-3 mt-2 flex-wrap">
                    <span className="text-[11.5px] text-[#dcdcea]" style={{ fontFamily: "var(--font-sans)" }}>
                      {notification.createdAt ? new Date(notification.createdAt).toLocaleString() : "-"}
                    </span>
                    <span className="text-[11.5px] text-[#4b4b66]" style={{ fontFamily: "var(--font-sans)" }}>
                      Audience: {getAudienceLabel(notification)}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(notification._id)}
                  disabled={deletingId === notification._id}
                  className="w-9 h-9 rounded-xl border border-[#5b4be020] bg-[#5b4be008] text-[#4b3fd6] hover:bg-[#5b4be012] transition-colors disabled:opacity-50 flex items-center justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </motion.div>
            ))
          )}
        </motion.div>
      </div>

      <AnimatePresence>
        {showCompose && (
          <motion.div className="fixed inset-0 z-[9999] flex items-center justify-center px-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-[#16132e]/45" onClick={() => setShowCompose(false)} />
            <motion.div
              className="relative w-full max-w-3xl rounded-2xl border border-[#ececf3] bg-[#ffffff] p-6 overflow-hidden"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              style={{ boxShadow: "0 0 80px #16132e2b" }}
            >
              <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-[#5b4be0] via-[#5a4fc4] to-[#0e9ec2] opacity-60" />
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="text-sm font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>
                    Send Notification
                  </h3>
                  <p className="text-[12px] text-[#64647d] mt-1" style={{ fontFamily: "var(--font-sans)" }}>
                    Choose the exact audience and publish a platform message instantly.
                  </p>
                </div>
                <button onClick={() => setShowCompose(false)} className="text-[#64647d] hover:text-[#4b4b66]">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[12px] text-[#64647d] mb-2" style={{ fontFamily: "var(--font-sans)" }}>
                    Audience
                  </label>
                  <div className="grid md:grid-cols-3 gap-2">
                    {TARGET_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        onClick={() =>
                          setForm((current) => ({
                            ...current,
                            target: option.value,
                            targetUser: option.value === "USER" ? current.targetUser : "",
                            targetWorkspace: option.value === "WORKSPACE" ? current.targetWorkspace : "",
                          }))
                        }
                        className={`rounded-xl border p-3 text-left transition-all ${
                          form.target === option.value ? "border-[#5b4be050] bg-[#5b4be015]" : "border-[#ececf3] bg-[#f7f6fb]"
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1.5">
                          <option.icon className={`w-4 h-4 ${form.target === option.value ? "text-[#4b3fd6]" : "text-[#64647d]"}`} />
                          <span className={`text-[12px] font-bold ${form.target === option.value ? "text-[#4b3fd6]" : "text-[#4b4b66]"}`} style={{ fontFamily: "var(--font-sans)" }}>
                            {option.label}
                          </span>
                        </div>
                        <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                          {option.desc}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                {form.target === "USER" && (
                  <div className="rounded-xl border border-[#ececf3] bg-[#f7f6fb] p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Search className="w-4 h-4 text-[#64647d]" />
                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search users by name, email, or role..."
                        className="w-full bg-transparent text-[#16132e] placeholder:text-[#dcdcea] outline-none text-sm"
                        style={{ fontFamily: "var(--font-sans)" }}
                      />
                    </div>
                    <div className="max-h-52 overflow-y-auto space-y-2">
                      {filteredUsers.map((user) => (
                        <button
                          key={user._id}
                          onClick={() => setForm((current) => ({ ...current, targetUser: user._id }))}
                          className={`w-full rounded-xl border px-3 py-3 flex items-center gap-3 text-left transition-all ${
                            form.targetUser === user._id ? "border-[#0e9ec240] bg-[#0e9ec210]" : "border-[#ececf3] bg-[#ffffff]"
                          }`}
                        >
                          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#0e9ec2] to-[#2bb89a] flex items-center justify-center text-white text-[12px] font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
                            {user.name?.charAt(0) || "U"}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-[#16132e] truncate">{user.name}</p>
                            <p className="text-[12px] text-[#64647d] truncate" style={{ fontFamily: "var(--font-sans)" }}>
                              {user.email}
                            </p>
                          </div>
                          <span className="text-[11.5px] px-2 py-0.5 rounded-full border border-[#7b72d420] bg-[#7b72d408] text-[#7b72d4]" style={{ fontFamily: "var(--font-sans)" }}>
                            {user.role}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {form.target === "WORKSPACE" && (
                  <div>
                    <label className="block text-[12px] text-[#64647d] mb-2" style={{ fontFamily: "var(--font-sans)" }}>
                      Workspace
                    </label>
                    <div className="grid md:grid-cols-2 gap-2 max-h-52 overflow-y-auto">
                      {workspaces.map((workspace) => (
                        <button
                          key={workspace._id}
                          onClick={() => setForm((current) => ({ ...current, targetWorkspace: workspace._id }))}
                          className={`rounded-xl border p-3 text-left transition-all ${
                            form.targetWorkspace === workspace._id ? "border-[#2bb89a40] bg-[#2bb89a10]" : "border-[#ececf3] bg-[#f7f6fb]"
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <UserCircle2 className="w-4 h-4 text-[#1f9d83]" />
                            <p className="text-xs font-bold text-[#16132e] truncate">{workspace.name}</p>
                          </div>
                          <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                            Send to everyone inside this workspace.
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-[12px] text-[#64647d] mb-2" style={{ fontFamily: "var(--font-sans)" }}>
                    Title
                  </label>
                  <input
                    className="w-full bg-[#f7f6fb] border border-[#ececf3] rounded-xl px-4 py-3 text-[#16132e] placeholder:text-[#dcdcea] focus:outline-none focus:border-[#5b4be044] text-sm"
                    style={{ fontFamily: "var(--font-sans)" }}
                    placeholder="Notification title..."
                    value={form.title}
                    onChange={(e) => setForm((current) => ({ ...current, title: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-[#64647d] mb-2" style={{ fontFamily: "var(--font-sans)" }}>
                    Message
                  </label>
                  <textarea
                    className="w-full bg-[#f7f6fb] border border-[#ececf3] rounded-xl px-4 py-3 text-[#16132e] placeholder:text-[#dcdcea] focus:outline-none focus:border-[#5b4be044] text-sm resize-none"
                    style={{ fontFamily: "var(--font-sans)" }}
                    rows={5}
                    placeholder="Write the message you want to deliver..."
                    value={form.message}
                    onChange={(e) => setForm((current) => ({ ...current, message: e.target.value }))}
                  />
                </div>

                <div className="rounded-xl border border-[#0e9ec220] bg-[#0e9ec208] p-3">
                  <p className="text-[12px] text-[#0b7a99] mb-1" style={{ fontFamily: "var(--font-sans)" }}>
                    Selected audience
                  </p>
                  <p className="text-[12px] text-[#4b4b66]" style={{ fontFamily: "var(--font-sans)" }}>
                    {selectedTarget?.label}
                    {form.target === "USER" && form.targetUser
                      ? ` - ${users.find((user) => user._id === form.targetUser)?.name || "User selected"}`
                      : ""}
                    {form.target === "WORKSPACE" && form.targetWorkspace
                      ? ` - ${workspaces.find((workspace) => workspace._id === form.targetWorkspace)?.name || "Workspace selected"}`
                      : ""}
                  </p>
                </div>
              </div>

              <div className="flex gap-3 mt-5">
                <button onClick={() => setShowCompose(false)} className="flex-1 py-2.5 rounded-xl border border-[#ececf3] text-[#4b4b66] text-xs" style={{ fontFamily: "var(--font-sans)" }}>
                  Cancel
                </button>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleSend} disabled={sending} className="flex-1 py-2.5 rounded-xl bg-[#5b4be0] text-white font-bold text-xs flex items-center justify-center gap-2 disabled:opacity-50" style={{ fontFamily: "var(--font-sans)" }}>
                  <Send className="w-3.5 h-3.5" />
                  {sending ? "Sending..." : "Send Notification"}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
};

export default AdminNotifications;
