// src/admin/pages/AdminSettings.jsx
import { motion } from "framer-motion";
import { Settings, Shield, Bell, Database, Globe } from "lucide-react";
import AdminLayout from "../components/AdminLayout";
import { useAuth } from "../../hooks/useAuth";

const SettingCard = ({ icon: Icon, title, desc, color, children }) => (
  <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
    className="rounded-2xl border border-[#ececf3] bg-[#ffffff] overflow-hidden">
    <div className="flex items-center gap-3 px-5 py-4 border-b border-[#ececf3]">
      <div className="w-8 h-8 rounded-xl flex items-center justify-center"
        style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
        <Icon className="w-4 h-4" style={{ color }} />
      </div>
      <div>
        <p className="text-xs font-bold text-[#16132e] tracking-wide" style={{ fontFamily: "var(--font-display)" }}>{title}</p>
        <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>{desc}</p>
      </div>
    </div>
    <div className="p-5">{children}</div>
  </motion.div>
);

const AdminSettings = () => {
  const { user } = useAuth();

  return (
    <AdminLayout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <p className="text-[12px] text-[#4b3fd6] mb-1" style={{ fontFamily: "var(--font-sans)" }}>Admin / Settings</p>
          <h1 className="text-2xl font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>Settings</h1>
        </motion.div>

        <div className="space-y-4">
          {/* Profile */}
          <SettingCard icon={Shield} title="Admin Profile" desc="Your admin account details" color="#5b4be0">
            <div className="flex items-center gap-4 p-4 rounded-xl bg-[#f7f6fb] border border-[#ececf3]">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#5b4be0] to-[#5a4fc4] flex items-center justify-center text-base font-extrabold text-white"
                style={{ fontFamily: "var(--font-display)", boxShadow: "0 0 20px #5b4be044" }}>
                {user?.name?.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-bold text-[#16132e]">{user?.name}</p>
                <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>{user?.email}</p>
                <p className="text-[12px] text-[#4b3fd6] mt-0.5" style={{ fontFamily: "var(--font-sans)" }}>Super Admin</p>
              </div>
            </div>
          </SettingCard>

          {/* Platform */}
          <SettingCard icon={Globe} title="Platform Info" desc="Current deployment details" color="#0e9ec2">
            <div className="space-y-3">
              {[
                { label: "Version",       value: "v2.0.0" },
                { label: "Environment",   value: import.meta.env.MODE || "development" },
                { label: "Backend URL",   value: import.meta.env.VITE_BACKEND_API_URL || "—" },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between py-2 border-b border-[#ececf3] last:border-0">
                  <span className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>{label}</span>
                  <span className="text-[12px] text-[#4b4b66]" style={{ fontFamily: "var(--font-sans)" }}>{value}</span>
                </div>
              ))}
            </div>
          </SettingCard>

          {/* Info */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
            className="p-4 rounded-xl border border-[#e8912d30] bg-[#e8912d08] flex items-start gap-3">
            <Settings className="w-4 h-4 text-[#e8912d] flex-shrink-0 mt-0.5" />
            <p className="text-[12px] text-[#4b4b66] leading-relaxed" style={{ fontFamily: "var(--font-sans)" }}>
              Advanced platform settings like email configuration, rate limits, and API keys
              should be managed through the backend environment variables and server configuration.
            </p>
          </motion.div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminSettings;