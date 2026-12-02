import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Users, Building2, Bell, Activity, TrendingUp, ShieldCheck, UserCheck, AlertTriangle, Sparkles } from "lucide-react";
import { AdminHero } from "../../components/console/Heroes";
import AdminLayout from "../components/AdminLayout";
import { useAdminApi } from "../hooks/useAdminApi";
import { OrbitSpinner } from "../../components/ui/InsightLoader";

const StatCard = ({ icon: Icon, label, value, color, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.5 }}
    className="relative rounded-2xl border border-[#ececf3] bg-[#ffffff] p-5 overflow-hidden group hover:border-[#5b4be033] transition-all duration-300"
    style={{ boxShadow: "0 4px 24px #16132e18" }}
  >
    <div className="absolute top-0 inset-x-0 h-[1.5px] opacity-60" style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }} />
    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ background: `radial-gradient(circle at 80% 20%, ${color}0d 0%, transparent 60%)` }} />
    <div className="relative">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
        <Icon className="w-5 h-5" style={{ color }} />
      </div>
      <p className="text-2xl font-extrabold text-[#16132e] mb-1" style={{ fontFamily: "var(--font-display)" }}>
        {value ?? "-"}
      </p>
      <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
        {label}
      </p>
    </div>
  </motion.div>
);

const AdminOverview = () => {
  const { getOverview, getUsers, getNotifications, getOrganizations, loading } = useAdminApi();
  const [overview, setOverview] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [workspaces, setWorkspaces] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [overviewRes, usersRes, notificationsRes, workspacesRes] = await Promise.all([
          getOverview(),
          getUsers(),
          getNotifications(),
          getOrganizations(),
        ]);
        const users = usersRes?.data || [];
        setOverview(overviewRes?.data || overviewRes);
        setRecentUsers(users.slice(0, 8));
        setNotifications(notificationsRes?.data || []);
        setWorkspaces(workspacesRes?.data || []);
      } catch {}
    };
    load();
  }, [getNotifications, getOrganizations, getOverview, getUsers]);

  const metrics = useMemo(() => {
    const activeUsers = recentUsers.filter((user) => user.status === "ACTIVE").length;
    const organizers = recentUsers.filter((user) => user.role === "ORGANIZER").length;
    const pendingVerify = recentUsers.filter((user) => user.verificationStatus === "PENDING").length;
    const bannedUsers = recentUsers.filter((user) => user.status === "BANNED").length;
    return { activeUsers, organizers, pendingVerify, bannedUsers };
  }, [recentUsers]);

  const cards = [
    { icon: Users, label: "Total Users", value: overview?.users, color: "#0b7a99" },
    { icon: Building2, label: "Workspaces", value: overview?.workspaces, color: "#7b72d4" },
    { icon: Bell, label: "Notifications", value: overview?.notifications, color: "#e8912d" },
    { icon: ShieldCheck, label: "Active Users", value: metrics.activeUsers, color: "#1f9d83" },
    { icon: TrendingUp, label: "Organizers", value: metrics.organizers, color: "#4b3fd6" },
    { icon: AlertTriangle, label: "Pending Verify", value: metrics.pendingVerify, color: "#e8912d" },
  ];

  return (
    <AdminLayout>
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-8">
        <AdminHero users={Number(overview?.users) || 0} workspaces={Number(overview?.workspaces) || 0} notifications={Number(overview?.notifications) || 0} pending={metrics.pendingVerify} />

        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
          {cards.map((card, index) => (
            <StatCard key={card.label} {...card} delay={index * 0.07} />
          ))}
        </div>

        <div className="grid xl:grid-cols-[1.25fr_1fr] gap-6 mb-8">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-[#ececf3] bg-[#ffffff] p-5" style={{ boxShadow: "0 4px 24px #16132e18" }}>
            <p className="text-[12px] text-[#0b7a99] mb-1" style={{ fontFamily: "var(--font-sans)" }}>
              Executive Summary
            </p>
            <h2 className="text-sm font-extrabold text-[#16132e] mb-4" style={{ fontFamily: "var(--font-display)" }}>
              Platform Health Snapshot
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#2bb89a20] bg-[#2bb89a08] p-4">
                <div className="flex items-center gap-2 mb-2">
                  <UserCheck className="w-4 h-4 text-[#1f9d83]" />
                  <p className="text-[12px] text-[#1f9d83]" style={{ fontFamily: "var(--font-sans)" }}>
                    Strong Signal
                  </p>
                </div>
                <p className="text-[12px] text-[#4b4b66] leading-relaxed" style={{ fontFamily: "var(--font-sans)" }}>
                  {metrics.activeUsers > 0
                    ? `${metrics.activeUsers} recent users are active, which indicates healthy platform engagement across the latest accounts.`
                    : "Active user momentum will appear here as new accounts start engaging."}
                </p>
              </div>
              <div className="rounded-xl border border-[#5b4be020] bg-[#5b4be008] p-4">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-[#4b3fd6]" />
                  <p className="text-[12px] text-[#4b3fd6]" style={{ fontFamily: "var(--font-sans)" }}>
                    Risk Watch
                  </p>
                </div>
                <p className="text-[12px] text-[#4b4b66] leading-relaxed" style={{ fontFamily: "var(--font-sans)" }}>
                  {metrics.pendingVerify > 0
                    ? `${metrics.pendingVerify} organizer accounts are still pending verification. This is the fastest place to reduce onboarding friction.`
                    : "No urgent organizer verification backlog detected in the latest set."}
                </p>
              </div>
              <div className="rounded-xl border border-[#7b72d420] bg-[#7b72d408] p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-[#7b72d4]" />
                  <p className="text-[12px] text-[#7b72d4]" style={{ fontFamily: "var(--font-sans)" }}>
                    Admin Focus
                  </p>
                </div>
                <p className="text-[12px] text-[#4b4b66] leading-relaxed" style={{ fontFamily: "var(--font-sans)" }}>
                  Use the notification center to target specific users or workspaces whenever platform-wide announcements are not the right fit.
                </p>
              </div>
              <div className="rounded-xl border border-[#e8912d20] bg-[#e8912d08] p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Bell className="w-4 h-4 text-[#e8912d]" />
                  <p className="text-[12px] text-[#e8912d]" style={{ fontFamily: "var(--font-sans)" }}>
                    Delivery Readiness
                  </p>
                </div>
                <p className="text-[12px] text-[#4b4b66] leading-relaxed" style={{ fontFamily: "var(--font-sans)" }}>
                  {notifications.length} admin notifications have been logged so far, giving you a visible audit trail for operational communication.
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="rounded-2xl border border-[#ececf3] bg-[#ffffff] p-5" style={{ boxShadow: "0 4px 24px #16132e18" }}>
            <p className="text-[12px] text-[#4b3fd6] mb-1" style={{ fontFamily: "var(--font-sans)" }}>
              Ops Mix
            </p>
            <h2 className="text-sm font-extrabold text-[#16132e] mb-4" style={{ fontFamily: "var(--font-display)" }}>
              User and Workspace Composition
            </h2>
            <div className="space-y-3">
              {[
                { label: "Recent Organizers", value: metrics.organizers, color: "#7b72d4" },
                { label: "Recent Active Users", value: metrics.activeUsers, color: "#1f9d83" },
                { label: "Banned Users", value: metrics.bannedUsers, color: "#4b3fd6" },
                { label: "Tracked Workspaces", value: workspaces.length, color: "#0b7a99" },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-[#ececf3] bg-[#f7f6fb] p-3 flex items-center justify-between">
                  <span className="text-[12px] text-[#4b4b66]" style={{ fontFamily: "var(--font-sans)" }}>
                    {item.label}
                  </span>
                  <span className="text-lg font-extrabold" style={{ color: item.color, fontFamily: "var(--font-display)" }}>
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.14 }} className="rounded-2xl border border-[#ececf3] bg-[#ffffff] overflow-hidden" style={{ boxShadow: "0 4px 24px #16132e18" }}>
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#ececf3]">
            <div>
              <p className="text-[12px] text-[#4b3fd6] mb-0.5" style={{ fontFamily: "var(--font-sans)" }}>
                Latest Registrations
              </p>
              <h2 className="text-sm font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>
                Recent Users
              </h2>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#2bb89a25] bg-[#2bb89a08]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2bb89a] animate-pulse" />
              <span className="text-[12px] text-[#1f9d83]" style={{ fontFamily: "var(--font-sans)" }}>
                Live
              </span>
            </div>
          </div>
          <div className="px-3 py-2">
            {loading && recentUsers.length === 0 ? (
              <div className="flex items-center justify-center py-12">
                <OrbitSpinner size={44} />
              </div>
            ) : recentUsers.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                  No users yet
                </p>
              </div>
            ) : (
              recentUsers.map((user, index) => {
                const roleColors = { SUPER_ADMIN: "#5b4be0", ORGANIZER: "#7b72d4", USER: "#0e9ec2" };
                const statusColors = { ACTIVE: "#2bb89a", SUSPENDED: "#e8912d", BANNED: "#5b4be0" };
                const verColors = { VERIFIED: "#2bb89a", PENDING: "#e8912d", REJECTED: "#5b4be0" };
                return (
                  <motion.div key={user._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.05 }} className="flex items-center gap-4 py-3 border-b border-[#ececf3] last:border-0 hover:bg-[#16132e04] px-2 rounded-xl transition-colors">
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center text-[12px] font-extrabold text-white flex-shrink-0" style={{ background: roleColors[user.role] || "#0e9ec2", fontFamily: "var(--font-display)" }}>
                      {user.name?.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-[#16132e] truncate">{user.name}</p>
                      <p className="text-[12px] text-[#64647d] truncate" style={{ fontFamily: "var(--font-sans)" }}>
                        {user.email}
                      </p>
                    </div>
                    <span className="text-[11.5px] px-2 py-0.5 rounded-full border hidden sm:block font-bold" style={{ color: roleColors[user.role] || "#0e9ec2", borderColor: `${roleColors[user.role]}30`, background: `${roleColors[user.role]}10`, fontFamily: "var(--font-sans)" }}>
                      {user.role?.replace("_", " ")}
                    </span>
                    <span className="text-[11.5px] px-2 py-0.5 rounded-full border font-bold" style={{ color: statusColors[user.status] || "#4b4b66", borderColor: `${statusColors[user.status]}30`, background: `${statusColors[user.status]}10`, fontFamily: "var(--font-sans)" }}>
                      {user.status}
                    </span>
                    {user.role === "ORGANIZER" && (
                      <span className="text-[11.5px] px-2 py-0.5 rounded-full border hidden md:block font-bold" style={{ color: verColors[user.verificationStatus] || "#4b4b66", borderColor: `${verColors[user.verificationStatus]}30`, background: `${verColors[user.verificationStatus]}10`, fontFamily: "var(--font-sans)" }}>
                        {user.verificationStatus || "PENDING"}
                      </span>
                    )}
                    <span className="text-[12px] text-[#dcdcea] hidden md:block flex-shrink-0" style={{ fontFamily: "var(--font-sans)" }}>
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "-"}
                    </span>
                  </motion.div>
                );
              })
            )}
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
};

export default AdminOverview;
