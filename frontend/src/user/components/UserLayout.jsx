import { LayoutDashboard, Building2, Bell, UserCircle, Settings } from "lucide-react";
import ConsoleShell from "../../components/console/ConsoleShell";

const NAV = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
  { icon: Building2, label: "Workspaces", path: "/dashboard/workspaces" },
  { icon: Bell, label: "Inbox", path: "/dashboard/notifications" },
  { icon: UserCircle, label: "Profile", path: "/dashboard/profile" },
  { icon: Settings, label: "Settings", path: "/dashboard/settings" },
];

/* User console identity: fresh mint-teal on a soft mint page */
const UserLayout = ({ children }) => (
  <ConsoleShell nav={NAV} tabs={[NAV[0], NAV[1], NAV[2]]} subtitle="My space" homePath="/dashboard" accent="#0fa594" roleLabel="Personal account" inbox="/dashboard/notifications"
    pageBg="#eef8f6" tint="rgba(15,165,148,.16)"
    chat={{ chips: ["What can I do as a User?", "How do I join a workspace?", "What do Viewer and Member roles mean?", "Why can't I create a project?"], greeting: "Hi, I am Flo. I can explain your role, workspaces and invitations." }}>
    {children}
  </ConsoleShell>
);
export default UserLayout;
