// src/user/pages/UserSettings.jsx
import { motion } from "framer-motion";
import { Settings, Shield, Globe, Info } from "lucide-react";
import UserLayout from "../components/UserLayout";
import { useAuth } from "../../hooks/useAuth";

const UserSettings = () => {
  const { user } = useAuth();

  return (
    <UserLayout>
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-8">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <p className="text-[12px] text-[#0b7f72] mb-1"
            style={{ fontFamily: "var(--font-sans)" }}>User / Settings</p>
          <h1 className="text-2xl font-extrabold text-[#16132e]"
            style={{ fontFamily: "var(--font-display)" }}>Settings</h1>
        </motion.div>

        <div className="space-y-4">
          {/* Account info */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-[#ececf3] bg-[#ffffff] overflow-hidden"
            style={{ boxShadow: "0 4px 24px #16132e18" }}>
            <div className="flex items-center gap-3 px-5 py-4 border-b border-[#ececf3]">
              <div className="w-8 h-8 rounded-xl bg-[#0fa59415] border border-[#0fa59430] flex items-center justify-center">
                <Shield className="w-4 h-4 text-[#0b7f72]" />
              </div>
              <div>
                <p className="text-xs font-extrabold text-[#16132e] tracking-wide"
                  style={{ fontFamily: "var(--font-display)" }}>Account Info</p>
                <p className="text-[12px] text-[#64647d]"
                  style={{ fontFamily: "var(--font-sans)" }}>Your account details</p>
              </div>
            </div>
            <div className="p-5 space-y-3">
              {[
                { label: "Name",   value: user?.name  },
                { label: "Email",  value: user?.email },
                { label: "Role",   value: "USER"      },
                { label: "Status", value: user?.status || "ACTIVE" },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between py-2 border-b border-[#ececf3] last:border-0">
                  <span className="text-[12px] text-[#64647d]"
                    style={{ fontFamily: "var(--font-sans)" }}>{label}</span>
                  <span className="text-[12px] text-[#4b4b66] font-bold"
                    style={{ fontFamily: "var(--font-sans)" }}>{value}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Platform info */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="rounded-2xl border border-[#ececf3] bg-[#ffffff] overflow-hidden"
            style={{ boxShadow: "0 4px 24px #16132e18" }}>
            <div className="flex items-center gap-3 px-5 py-4 border-b border-[#ececf3]">
              <div className="w-8 h-8 rounded-xl bg-[#7b72d415] border border-[#7b72d430] flex items-center justify-center">
                <Globe className="w-4 h-4 text-[#7b72d4]" />
              </div>
              <p className="text-xs font-extrabold text-[#16132e] tracking-wide"
                style={{ fontFamily: "var(--font-display)" }}>Platform</p>
            </div>
            <div className="p-5 space-y-3">
              {[
                { label: "Version",     value: "v2.0.0" },
                { label: "Environment", value: import.meta.env.MODE || "production" },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between py-2 border-b border-[#ececf3] last:border-0">
                  <span className="text-[12px] text-[#64647d]"
                    style={{ fontFamily: "var(--font-sans)" }}>{label}</span>
                  <span className="text-[12px] text-[#4b4b66]"
                    style={{ fontFamily: "var(--font-sans)" }}>{value}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Note */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
            className="flex items-start gap-3 p-4 rounded-xl border border-[#ececf3] bg-[#ffffff]">
            <Info className="w-4 h-4 text-[#64647d] flex-shrink-0 mt-0.5" />
            <p className="text-[12px] text-[#64647d] leading-relaxed"
              style={{ fontFamily: "var(--font-sans)" }}>
              To change your email or password, please contact support or use the forgot password flow.
            </p>
          </motion.div>
        </div>
      </div>
    </UserLayout>
  );
};

export default UserSettings;