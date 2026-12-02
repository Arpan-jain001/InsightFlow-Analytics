import { LayoutDashboard, Users, Building2, ShieldCheck, FolderKanban, UserPlus, Megaphone, Settings } from "lucide-react";
import ConsoleShell from "../../components/console/ConsoleShell";

const NAV = [
  { icon: LayoutDashboard, label: "Overview", path: "/admin-dashboard" },
  { icon: Users, label: "Users", path: "/admin-dashboard/users" },
  { icon: Building2, label: "Organizations", path: "/admin-dashboard/organizations" },
  { icon: ShieldCheck, label: "Verifications", path: "/admin-dashboard/verifications" },
  { icon: Building2, label: "Workspaces", path: "/admin-dashboard/workspaces" },
  { icon: FolderKanban, label: "Projects", path: "/admin-dashboard/projects" },
  { icon: UserPlus, label: "Admins", path: "/admin-dashboard/admins" },
  { icon: Megaphone, label: "Broadcasts", path: "/admin-dashboard/notifications" },
  { icon: Settings, label: "Settings", path: "/admin-dashboard/settings" },
];

/* Admin console identity: dark control-room chrome, indigo accent, cool page */
const AdminLayout = ({ children }) => (
  <ConsoleShell nav={NAV} tabs={[NAV[0], NAV[1], NAV[3], NAV[5]]} subtitle="Admin platform" homePath="/admin-dashboard" accent="#7b6cff" roleLabel="Super Admin"
    theme="dark" pageBg="#eceef8" tint="rgba(91,75,224,.16)">
    {children}
  </ConsoleShell>
);
export default AdminLayout;
