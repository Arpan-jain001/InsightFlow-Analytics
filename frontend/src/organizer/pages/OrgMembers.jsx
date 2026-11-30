import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, UserPlus, RefreshCw, X, Building2, Mail, Trash2 } from "lucide-react";
import OrgLayout from "../components/OrgLayout";
import { useOrgApi } from "../hooks/useOrgApi";
import TypedDeleteModal from "../../components/TypedDeleteModal";
import { OrbitSpinner } from "../../components/ui/InsightLoader";

const AddMemberModal = ({ workspaces, onClose, onAdd }) => {
  const [form, setForm] = useState({ workspaceId: workspaces[0]?._id || "", email: "", role: "MEMBER" });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const handleAdd = async () => {
    if (!form.workspaceId || !form.email.trim()) {
      setErr("Workspace and email are required.");
      return;
    }

    setSaving(true);
    try {
      await onAdd(form.workspaceId, form.email.trim(), form.role);
      onClose();
    } catch (error) {
      setErr(error.message || "Failed to send invitation.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div className="fixed inset-0 z-[9999] flex items-center justify-center px-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-[#16132e]/45" onClick={onClose} />
      <motion.div
        className="relative w-full max-w-md rounded-2xl overflow-hidden"
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        style={{ background: "linear-gradient(135deg,#f7f6fb,#ffffff)", border: "1px solid #7b72d422", boxShadow: "0 0 60px #7b72d408, 0 20px 60px #16132e2b" }}
      >
        <div className="h-[2px] bg-gradient-to-r from-[#7b72d4] via-[#f67963] to-transparent" />
        <div className="p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>
              Invite Member
            </h3>
            <button onClick={onClose} className="w-8 h-8 rounded-xl border border-[#ececf3] flex items-center justify-center text-[#64647d] hover:text-[#4b4b66]">
              <X className="w-4 h-4" />
            </button>
          </div>

          {err && (
            <div className="mb-4 px-3 py-2.5 rounded-xl border border-[#e5484d30] bg-[#e5484d08] text-[12px] text-[#e5484d]" style={{ fontFamily: "var(--font-sans)" }}>
              {err}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-[12.5px] text-[#64647d] mb-2" style={{ fontFamily: "var(--font-sans)" }}>
                Workspace
              </label>
              <select
                className="w-full bg-[#f7f6fb] border border-[#ececf3] rounded-xl px-4 py-3 text-[#16132e] focus:outline-none focus:border-[#7b72d444] text-sm"
                style={{ fontFamily: "var(--font-sans)" }}
                value={form.workspaceId}
                onChange={(e) => setForm((current) => ({ ...current, workspaceId: e.target.value }))}
              >
                {workspaces.map((workspace) => (
                  <option key={workspace._id} value={workspace._id} style={{ background: "#f7f6fb" }}>
                    {workspace.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[12.5px] text-[#64647d] mb-2" style={{ fontFamily: "var(--font-sans)" }}>
                Member Email
              </label>
              <input
                className="w-full bg-[#f7f6fb] border border-[#ececf3] rounded-xl px-4 py-3 text-[#16132e] placeholder:text-[#8d8da6] focus:outline-none focus:border-[#7b72d444] text-sm"
                style={{ fontFamily: "var(--font-sans)" }}
                placeholder="member@example.com"
                value={form.email}
                onChange={(e) => {
                  setForm((current) => ({ ...current, email: e.target.value }));
                  setErr("");
                }}
              />
            </div>

            <div>
              <label className="block text-[12.5px] text-[#64647d] mb-2" style={{ fontFamily: "var(--font-sans)" }}>
                Role
              </label>
              <div className="flex gap-2">
                {["MEMBER", "ADMIN", "VIEWER"].map((role) => (
                  <button
                    key={role}
                    onClick={() => setForm((current) => ({ ...current, role }))}
                    className="flex-1 py-2.5 rounded-xl text-[12.5px] font-bold border transition-all"
                    style={{
                      borderColor: form.role === role ? "#7b72d450" : "#ececf3",
                      background: form.role === role ? "#7b72d415" : "transparent",
                      color: form.role === role ? "#7b72d4" : "#64647d",
                      fontFamily: "var(--font-sans)",
                    }}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-[#f6796320] bg-[#f6796308] p-3">
            <p className="text-[12.5px] text-[#e5604a] mb-1" style={{ fontFamily: "var(--font-sans)" }}>
              Invite flow
            </p>
            <p className="text-[12px] text-[#4b4b66] leading-relaxed" style={{ fontFamily: "var(--font-sans)" }}>
              InsightFlow will send a collaboration email with an accept-invitation button. The member becomes active after accepting the invite.
            </p>
          </div>

          <div className="flex gap-3 mt-5">
            <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-[#ececf3] text-[#4b4b66] text-xs" style={{ fontFamily: "var(--font-sans)" }}>
              Cancel
            </button>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleAdd} disabled={saving} className="flex-1 py-2.5 rounded-xl font-bold text-xs text-white disabled:opacity-50" style={{ background: "#7b72d4", fontFamily: "var(--font-sans)" }}>
              {saving ? "Sending..." : "Send Invite"}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const OrgMembers = () => {
  const { getMyWorkspaces, getMembers, addMember, removeMember, loading } = useOrgApi();
  const [workspaces, setWorkspaces] = useState([]);
  const [selectedWs, setSelectedWs] = useState(null);
  const [members, setMembers] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [toast, setToast] = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);
  const [removing, setRemoving] = useState(false);

  const showToast = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3200);
  };

  const loadWorkspaces = useCallback(async () => {
    try {
      const response = await getMyWorkspaces();
      const nextWorkspaces = response?.data || [];
      setWorkspaces(nextWorkspaces);
      if (nextWorkspaces.length > 0 && !selectedWs) {
        setSelectedWs(nextWorkspaces[0]);
      }
    } catch {}
  }, [getMyWorkspaces, selectedWs]);

  const loadMembers = useCallback(async () => {
    if (!selectedWs?._id) return;
    try {
      const response = await getMembers(selectedWs._id);
      setMembers(response?.data || []);
    } catch {}
  }, [getMembers, selectedWs]);

  useEffect(() => {
    loadWorkspaces();
  }, [loadWorkspaces]);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  const handleAdd = async (workspaceId, email, role) => {
    const response = await addMember(workspaceId, email, role);
    showToast("success", response?.message || "Invitation sent.");
    if (selectedWs?._id === workspaceId) {
      loadMembers();
    }
  };

  const handleRemove = async (confirmation) => {
    if (!deleteModal?.workspaceId || !deleteModal?.userId) return;
    setRemoving(true);
    try {
      const response = await removeMember(deleteModal.workspaceId, deleteModal.userId, confirmation);
      showToast("success", response?.message || "Member removed.");
      setDeleteModal(null);
      loadMembers();
    } catch (error) {
      showToast("error", error.message || "Failed to remove member.");
    } finally {
      setRemoving(false);
    }
  };

  const roleColors = { OWNER: "#e5484d", ADMIN: "#7b72d4", MEMBER: "#3b2fa8", VIEWER: "#f67963" };

  return (
    <OrgLayout>
      <AnimatePresence>
        {toast && (
          <motion.div
            className="fixed top-20 right-6 z-[10000] px-4 py-3 rounded-xl border text-xs font-bold"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{
              fontFamily: "var(--font-sans)",
              background: toast.type === "success" ? "#f6796315" : "#e5484d15",
              borderColor: toast.type === "success" ? "#f6796330" : "#e5484d30",
              color: toast.type === "success" ? "#f67963" : "#e5484d",
            }}
          >
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-8">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <p className="text-[12.5px] text-[#e5604a] mb-1" style={{ fontFamily: "var(--font-sans)" }}>
            Organizer / Members
          </p>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-2xl font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>
                Team Members
              </h1>
              <p className="text-[12px] text-[#64647d] mt-1" style={{ fontFamily: "var(--font-sans)" }}>
                Invite teammates by email, track pending invites, and permanently remove access when needed.
              </p>
            </div>
            <div className="flex gap-2">
              <motion.button whileTap={{ scale: 0.95 }} onClick={loadMembers} className="px-3 py-2 rounded-xl border border-[#ececf3] text-[#64647d] hover:text-[#e5604a] hover:border-[#f6796333] transition-all">
                <RefreshCw className="w-4 h-4" />
              </motion.button>
              {workspaces.length > 0 && (
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={() => setShowAdd(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-xs text-white" style={{ background: "#7b72d4", fontFamily: "var(--font-sans)" }}>
                  <UserPlus className="w-3.5 h-3.5" /> Invite Member
                </motion.button>
              )}
            </div>
          </div>
        </motion.div>

        {workspaces.length === 0 ? (
          <div className="text-center py-20">
            <Building2 className="w-12 h-12 text-[#8d8da6] mx-auto mb-4" />
            <p className="text-sm text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
              Create a workspace first to manage members
            </p>
          </div>
        ) : (
          <>
            <div className="flex gap-2 mb-6 flex-wrap">
              {workspaces.map((workspace) => (
                <button
                  key={workspace._id}
                  onClick={() => setSelectedWs(workspace)}
                  className="px-4 py-2 rounded-xl text-[12px] font-bold border transition-all"
                  style={{
                    borderColor: selectedWs?._id === workspace._id ? "#f6796350" : "#ececf3",
                    background: selectedWs?._id === workspace._id ? "#f6796315" : "transparent",
                    color: selectedWs?._id === workspace._id ? "#f67963" : "#64647d",
                    fontFamily: "var(--font-sans)",
                  }}
                >
                  {workspace.name}
                </button>
              ))}
            </div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="rounded-2xl border border-[#ececf3] bg-[#ffffff] overflow-hidden" style={{ boxShadow: "0 4px 24px #16132e18" }}>
              <div className="grid grid-cols-[1.8fr_2fr_1fr_1fr_1fr] gap-4 px-5 py-3 border-b border-[#ececf3] text-[12.5px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                <span>Member</span>
                <span>Email</span>
                <span>Role</span>
                <span>Status</span>
                <span>Action</span>
              </div>

              {loading && members.length === 0 ? (
                <div className="flex justify-center py-16">
                  <OrbitSpinner size={44} />
                </div>
              ) : members.length === 0 ? (
                <div className="text-center py-16">
                  <Users className="w-8 h-8 text-[#8d8da6] mx-auto mb-3" />
                  <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                    No members or pending invites in this workspace
                  </p>
                </div>
              ) : (
                members.map((member, index) => {
                  const roleColor = roleColors[member.role] || "#4b4b66";
                  const statusColor = member.status === "ACTIVE" ? "#f67963" : "#e8912d";
                  const displayName = member.userId?.name || member.userId?.email || "Pending Member";
                  const displayEmail = member.userId?.email || "Unavailable";

                  return (
                    <motion.div
                      key={member._id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.04 }}
                      className="grid grid-cols-[1.8fr_2fr_1fr_1fr_1fr] gap-4 items-center px-5 py-3.5 border-b border-[#ececf3]/50 last:border-0 hover:bg-[#16132e04] transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#7b72d4] to-[#5a4fc4] flex items-center justify-center text-[12px] font-extrabold text-white flex-shrink-0" style={{ fontFamily: "var(--font-display)" }}>
                          {displayName.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <span className="block text-xs font-bold text-[#16132e] truncate">{displayName}</span>
                          {member.invitedBy?.name && member.status === "PENDING" && (
                            <span className="block text-[12.5px] text-[#64647d] truncate" style={{ fontFamily: "var(--font-sans)" }}>
                              Invited by {member.invitedBy.name}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="min-w-0">
                        <span className="text-[12px] text-[#64647d] truncate flex items-center gap-2" style={{ fontFamily: "var(--font-sans)" }}>
                          <Mail className="w-3 h-3 text-[#8d8da6]" />
                          {displayEmail}
                        </span>
                      </div>

                      <span className="text-[12px] px-2 py-0.5 rounded-full border font-bold w-fit" style={{ color: roleColor, borderColor: `${roleColor}30`, background: `${roleColor}10`, fontFamily: "var(--font-sans)" }}>
                        {member.role}
                      </span>

                      <span className="text-[12px] px-2 py-0.5 rounded-full border font-bold w-fit" style={{ color: statusColor, borderColor: `${statusColor}30`, background: `${statusColor}10`, fontFamily: "var(--font-sans)" }}>
                        {member.status}
                      </span>

                      <div>
                        {member.role === "OWNER" ? (
                          <span className="text-[12.5px] text-[#8d8da6]" style={{ fontFamily: "var(--font-sans)" }}>
                            Protected
                          </span>
                        ) : (
                          <button
                            onClick={() =>
                              setDeleteModal({
                                workspaceId: selectedWs?._id,
                                userId: member.userId?._id,
                                name: member.userId?.name || member.userId?.email || "member",
                              })
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#e5484d20] bg-[#e5484d08] text-[#e5484d] hover:bg-[#e5484d12] transition-colors text-[12.5px]"
                            style={{ fontFamily: "var(--font-sans)" }}
                          >
                            <Trash2 className="w-3 h-3" />
                            Remove
                          </button>
                        )}
                      </div>
                    </motion.div>
                  );
                })
              )}
            </motion.div>
          </>
        )}
      </div>

      <AnimatePresence>
        {showAdd && workspaces.length > 0 && <AddMemberModal workspaces={workspaces} onClose={() => setShowAdd(false)} onAdd={handleAdd} />}
      </AnimatePresence>

      <AnimatePresence>
        {deleteModal && (
          <TypedDeleteModal
            title="Remove Member Permanently"
            itemName={deleteModal.name}
            description={`Permanently remove "${deleteModal.name}" from this workspace? They will lose access immediately.`}
            confirmLabel="Remove Permanently"
            deleting={removing}
            onCancel={() => !removing && setDeleteModal(null)}
            onConfirm={handleRemove}
          />
        )}
      </AnimatePresence>
    </OrgLayout>
  );
};

export default OrgMembers;
