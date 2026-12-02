// src/organizer/pages/OrgNotifications.jsx
import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Bell, CheckCheck, Trash2 } from "lucide-react";
import EmptyRobot from "../components/EmptyRobot";
import OrgLayout from "../components/OrgLayout";
import { useOrgApi } from "../hooks/useOrgApi";
import { useAuth } from "../../hooks/useAuth";
import RefreshButton from "../../components/ui/RefreshButton";
import { OrbitSpinner } from "../../components/ui/InsightLoader";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

const OrgNotifications = () => {
  const { getNotifications, markRead, markAllRead, clearNotifications, loading, error } = useOrgApi();
  const { user } = useAuth();
  const userId = user?._id;
  const [notifs, setNotifs] = useState([]);
  const [status, setStatus] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await getNotifications();
      setNotifs(res?.data || []);
    } catch {
      // The API hook exposes the error shown below.
    }
  }, [getNotifications]);

  useEffect(() => { load(); }, [load]);

  const handleRefresh = () => {
    setStatus("");
    return load();
  };

  const updateInbox = async (request, update, successMessage = "") => {
    if (loading) return;
    setStatus("");
    try {
      const response = await request();
      setNotifs((previous) => update(previous, response));
      setStatus(successMessage);
      window.dispatchEvent(new Event("org:notifs-changed")); window.dispatchEvent(new Event("notifs:changed"));
    } catch {
      // Keep the current list so the user can retry.
    }
  };

  const isUnread = (notification) => !notification.readBy?.includes(userId);

  const handleMarkRead = (id) =>
    updateInbox(() => markRead(id), (previous, response) =>
      previous.map((notification) => notification._id === id ? response.data : notification)
    );

  const handleMarkAllRead = () =>
    updateInbox(markAllRead, (previous) =>
      previous.map((notification) =>
        isUnread(notification)
          ? { ...notification, readBy: [...(notification.readBy || []), userId] }
          : notification
      ),
      "All notifications marked as read."
    );

  const [confirmOpen, setConfirmOpen] = useState(false);
  const handleClearAll = () => setConfirmOpen(true);
  const doClear = () => { setConfirmOpen(false); return updateInbox(clearNotifications, () => [], "Inbox cleared."); };

  const unreadCount = notifs.filter(isUnread).length;

  const TYPE_COLORS = { GLOBAL: "#f67963", USER: "#3b2fa8", WORKSPACE: "#7b72d4" };

  return (
    <OrgLayout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <p className="text-[12.5px] text-[#e5604a] mb-1" style={{ fontFamily: "var(--font-sans)" }}>Organizer / Inbox</p>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>Notifications</h1>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[12.5px] font-bold text-white"
                  style={{ background: "#f67963", fontFamily: "var(--font-sans)" }}>{unreadCount}</span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {notifs.length > 0 && (
                <motion.button type="button" whileTap={{ scale: 0.95 }} onClick={handleMarkAllRead} disabled={loading || !userId || unreadCount === 0}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#f6796330] text-[#e5604a] text-[12.5px] font-bold hover:bg-[#f6796310] transition-all disabled:opacity-50"
                  style={{ fontFamily: "var(--font-sans)" }}>
                  <CheckCheck className="w-3.5 h-3.5" /> Mark All Read
                </motion.button>
              )}
              {notifs.length > 0 && (
                <motion.button type="button" whileTap={{ scale: 0.95 }} onClick={handleClearAll} disabled={loading}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#e5484d30] text-[#b82e38] text-[12.5px] font-bold hover:bg-[#e5484d10] transition-all disabled:opacity-50">
                  <Trash2 className="w-3.5 h-3.5" /> Clear All
                </motion.button>
              )}
              <RefreshButton onClick={handleRefresh} loading={loading} />
            </div>
          </div>
        </motion.div>

        {error && (
          <p role="alert" className="mb-4 rounded-xl border border-[#e5484d30] bg-white px-4 py-3 text-sm text-[#b82e38]">
            {error}
          </p>
        )}
        <p role="status" className={status ? "mb-4 text-sm text-[#4b4b66]" : "sr-only"}>{status}</p>
        {(!error || notifs.length > 0) && <div className="rounded-2xl border border-[#ececf3] bg-[#ffffff] overflow-hidden"
          style={{ boxShadow: "0 4px 24px #16132e18" }}>
          {loading && notifs.length === 0 ? (
            <div className="flex justify-center py-16">
              <OrbitSpinner size={44} />
            </div>
          ) : notifs.length === 0 ? (
            <EmptyRobot title="All caught up" text="No notifications right now. I will let you know when something needs your attention." />
          ) : (
            notifs.map((n, i) => {
              const unread = isUnread(n);
              const tc = TYPE_COLORS[n.type] || "#f67963";
              return (
                <motion.div key={n._id}
                  initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                  className={`flex items-start gap-4 px-5 py-4 border-b border-[#ececf3]/50 last:border-0 transition-colors ${unread ? "cursor-pointer bg-[#f6796304]" : "hover:bg-[#16132e03]"}`}
                  onClick={() => unread && handleMarkRead(n._id)}>
                  {/* Unread dot */}
                  <div className="flex-shrink-0 mt-1.5">
                    <div className={`w-2 h-2 rounded-full transition-colors ${unread ? "bg-[#f67963]" : "bg-[#ececf3]"}`} />
                  </div>

                  {/* Icon */}
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: `${tc}15`, border: `1px solid ${tc}25` }}>
                    <Bell className="w-4 h-4" style={{ color: tc }} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm font-bold ${unread ? "text-[#16132e]" : "text-[#4b4b66]"}`}>{n.title}</p>
                      <span className="text-[12px] px-2 py-0.5 rounded-full border flex-shrink-0"
                        style={{ color: tc, borderColor: `${tc}30`, background: `${tc}10`, fontFamily: "var(--font-sans)" }}>
                        {n.type}
                      </span>
                    </div>
                    <p className="text-xs text-[#64647d] mt-0.5 leading-relaxed" style={{ fontFamily: "var(--font-sans)" }}>{n.message}</p>
                    <p className="text-[12.5px] text-[#8d8da6] mt-1.5" style={{ fontFamily: "var(--font-sans)" }}>
                      {n.createdAt ? new Date(n.createdAt).toLocaleString() : "—"}
                    </p>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>}
      </div>
      <ConfirmDialog open={confirmOpen} title="Clear all notifications?" text="They will be removed from your inbox. Other people keep theirs." confirmLabel="Clear all" onConfirm={doClear} onCancel={() => setConfirmOpen(false)} />
    </OrgLayout>
  );
};

export default OrgNotifications;
