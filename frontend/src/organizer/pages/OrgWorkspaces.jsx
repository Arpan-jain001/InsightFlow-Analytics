// src/organizer/pages/OrgWorkspaces.jsx
import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Building2, Plus, X, Users, RefreshCw, Copy, Check, Trash2, UserPlus, ChevronDown, ChevronUp } from "lucide-react";
import EmptyRobot from "../components/EmptyRobot";
import OrgLayout from "../components/OrgLayout";
import { useOrgApi } from "../hooks/useOrgApi";
import { useAuth } from "../../hooks/useAuth";
import TypedDeleteModal from "../../components/TypedDeleteModal";
import RefreshButton from "../../components/ui/RefreshButton";
import { OrbitSpinner } from "../../components/ui/InsightLoader";

const Toast = ({ toast }) => {
  if (!toast) return null;
  return (
    <motion.div className="fixed top-20 right-6 z-[10000] px-4 py-3 rounded-xl border text-xs font-bold"
      initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
      style={{ fontFamily: "var(--font-sans)", background: toast.type === "success" ? "#f6796315" : "#e5484d15", borderColor: toast.type === "success" ? "#f6796330" : "#e5484d30", color: toast.type === "success" ? "#f67963" : "#e5484d" }}>
      {toast.type === "success" ? "✅" : "❌"} {toast.msg}
    </motion.div>
  );
};

const AddMemberModal = ({ wsName, wsId, onClose, onAdd }) => {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("MEMBER");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const handleAdd = async () => {
    if (!email.trim()) { setErr("Email required."); return; }
    setSaving(true);
    try { await onAdd(wsId, email.trim(), role); onClose(); }
    catch (e) { setErr(e.message || "Failed to add member."); }
    finally { setSaving(false); }
  };

  return (
    <motion.div className="fixed inset-0 z-[9999] flex items-center justify-center px-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-[#16132e]/45" onClick={onClose} />
      <motion.div className="relative w-full max-w-md rounded-2xl overflow-hidden"
        initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
        style={{ background: "linear-gradient(135deg,#f7f6fb,#ffffff)", border: "1px solid #7b72d422", boxShadow: "0 0 60px #7b72d408, 0 20px 60px #16132e2b" }}>
        <div className="h-[2px] bg-gradient-to-r from-[#7b72d4] via-[#f67963] to-transparent" />
        <div className="p-6">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-base font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>Add Member</h3>
            <button onClick={onClose} className="w-8 h-8 rounded-xl border border-[#ececf3] flex items-center justify-center text-[#64647d] hover:text-[#4b4b66]"><X className="w-4 h-4" /></button>
          </div>
          <p className="text-[12.5px] text-[#64647d] mb-5" style={{ fontFamily: "var(--font-sans)" }}>
            Workspace: <span className="text-[#e5604a]">{wsName}</span>
          </p>
          {err && <div className="mb-4 px-3 py-2.5 rounded-xl border border-[#e5484d30] bg-[#e5484d08] text-[12px] text-[#e5484d]" style={{ fontFamily: "var(--font-sans)" }}>❌ {err}</div>}
          <div className="space-y-4">
            <div>
              <label className="block text-[12.5px] text-[#64647d] mb-2" style={{ fontFamily: "var(--font-sans)" }}>Email Address</label>
              <input type="email" className="w-full bg-[#f7f6fb] border border-[#ececf3] rounded-xl px-4 py-3 text-[#16132e] placeholder:text-[#8d8da6] focus:outline-none focus:border-[#7b72d444] text-sm" style={{ fontFamily: "var(--font-sans)" }}
                placeholder="member@example.com" value={email} onChange={e => { setEmail(e.target.value); setErr(""); }} autoFocus />
            </div>
            <div>
              <label className="block text-[12.5px] text-[#64647d] mb-2" style={{ fontFamily: "var(--font-sans)" }}>Role</label>
              <div className="flex gap-2">
                {[{ v: "MEMBER", c: "#3b2fa8" }, { v: "ADMIN", c: "#7b72d4" }, { v: "VIEWER", c: "#f67963" }].map(({ v, c }) => (
                  <button key={v} onClick={() => setRole(v)}
                    className="flex-1 py-2.5 rounded-xl text-[12.5px] font-bold border transition-all"
                    style={{ borderColor: role === v ? `${c}50` : "#ececf3", background: role === v ? `${c}15` : "transparent", color: role === v ? c : "#64647d", fontFamily: "var(--font-sans)" }}>
                    {v}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="flex gap-3 mt-5">
            <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-[#ececf3] text-[#4b4b66] text-xs" style={{ fontFamily: "var(--font-sans)" }}>Cancel</button>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleAdd} disabled={saving}
              className="flex-1 py-2.5 rounded-xl font-bold text-xs text-white disabled:opacity-50"
              style={{ background: "#7b72d4", fontFamily: "var(--font-sans)" }}>{saving ? "Adding..." : "Add Member"}</motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const CreateModal = ({ onClose, onCreate }) => {
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const handleCreate = async () => {
    if (!name.trim()) { setErr("Name required."); return; }
    setSaving(true);
    try { await onCreate(name.trim()); onClose(); }
    catch (e) { setErr(e.message || "Failed."); }
    finally { setSaving(false); }
  };
  return (
    <motion.div className="fixed inset-0 z-[9999] flex items-center justify-center px-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-[#16132e]/45" onClick={onClose} />
      <motion.div className="relative w-full max-w-md rounded-2xl overflow-hidden"
        initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
        style={{ background: "linear-gradient(135deg,#f7f6fb,#ffffff)", border: "1px solid #f6796322", boxShadow: "0 0 60px #f6796308, 0 20px 60px #16132e2b" }}>
        <div className="h-[2px] bg-gradient-to-r from-[#f67963] via-[#3b2fa8] to-transparent" />
        <div className="p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>New Workspace</h3>
            <button onClick={onClose} className="w-8 h-8 rounded-xl border border-[#ececf3] flex items-center justify-center text-[#64647d] hover:text-[#4b4b66]"><X className="w-4 h-4" /></button>
          </div>
          {err && <div className="mb-4 px-3 py-2.5 rounded-xl border border-[#e5484d30] bg-[#e5484d08] text-[12px] text-[#e5484d]" style={{ fontFamily: "var(--font-sans)" }}>❌ {err}</div>}
          <label className="block text-[12.5px] text-[#64647d] mb-2" style={{ fontFamily: "var(--font-sans)" }}>Workspace Name</label>
          <input className="w-full bg-[#f7f6fb] border border-[#ececf3] rounded-xl px-4 py-3 text-[#16132e] placeholder:text-[#8d8da6] focus:outline-none focus:border-[#f6796344] text-sm mb-5"
            style={{ fontFamily: "var(--font-sans)" }} placeholder="My Analytics Workspace"
            value={name} onChange={e => { setName(e.target.value); setErr(""); }} onKeyDown={e => e.key === "Enter" && handleCreate()} autoFocus />
          <div className="flex gap-3">
            <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-[#ececf3] text-[#4b4b66] text-xs" style={{ fontFamily: "var(--font-sans)" }}>Cancel</button>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleCreate} disabled={saving}
              className="flex-1 py-2.5 rounded-xl font-bold text-xs text-white disabled:opacity-50"
              style={{ background: "#f67963", fontFamily: "var(--font-sans)" }}>{saving ? "Creating..." : "Create"}</motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

// ✅ Fixed Copy Button — no text disappears, fallback for all browsers
const CopyBtn = ({ text }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = (e) => {
    e.stopPropagation();
    e.preventDefault();
    try {
      navigator.clipboard.writeText(text).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }).catch(() => fallbackCopy());
    } catch {
      fallbackCopy();
    }
  };
  const fallbackCopy = () => {
    const el = document.createElement("textarea");
    el.value = text;
    el.style.cssText = "position:fixed;top:-9999px;left:-9999px;opacity:0";
    document.body.appendChild(el);
    el.select();
    el.setSelectionRange(0, 99999);
    document.execCommand("copy");
    document.body.removeChild(el);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <motion.button type="button" whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={handleCopy}
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg flex-shrink-0 select-none"
      style={{ color: copied ? "#f67963" : "#64647d", background: copied ? "#f6796315" : "transparent" }}>
      {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
      <span className="text-[12px]" style={{ fontFamily: "var(--font-sans)" }}>
        {copied ? "Copied!" : "Copy"}
      </span>
    </motion.button>
  );
};

const ROLE_COLORS = { OWNER: "#e5484d", ADMIN: "#7b72d4", MEMBER: "#3b2fa8", VIEWER: "#f67963" };

const OrgWorkspaces = () => {
  const { getMyWorkspaces, createWorkspace, deleteWorkspace, getMembers, addMember, removeMember, loading } = useOrgApi();
  const { user } = useAuth();
  const [workspaces, setWorkspaces] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  useEffect(() => { if (new URLSearchParams(window.location.search).get("new")) setShowCreate(true); }, []);
  const [expandedWs, setExpandedWs] = useState(null);
  const [membersMap, setMembersMap] = useState({});
  const [deleteWsModal, setDeleteWsModal] = useState(null);
  const [addMemberModal, setAddMemberModal] = useState(null);
  const [removeMemberModal, setRemoveMemberModal] = useState(null);
  const [toast, setToast] = useState(null);
  const [removingMember, setRemovingMember] = useState(false);
  const isVerified = user?.verificationStatus === "VERIFIED";

  const showToast = (type, msg) => { setToast({ type, msg }); setTimeout(() => setToast(null), 3000); };

  const load = useCallback(async () => {
    try { const res = await getMyWorkspaces(); setWorkspaces(res?.data || []); } catch {}
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (name) => {
    await createWorkspace(name);
    showToast("success", "Workspace created!");
    load();
  };

  const handleDeleteWs = async (wsId, confirmation) => {
    try {
      await deleteWorkspace(wsId, confirmation);
      showToast("success", "Workspace deleted.");
      setDeleteWsModal(null);
      if (expandedWs === wsId) setExpandedWs(null);
      setMembersMap(m => { const n = { ...m }; delete n[wsId]; return n; });
      load();
    } catch (e) { showToast("error", e.message || "Delete failed."); }
  };

  const toggleExpand = async (wsId) => {
    if (expandedWs === wsId) { setExpandedWs(null); return; }
    setExpandedWs(wsId);
    try {
      const res = await getMembers(wsId);
      setMembersMap(m => ({ ...m, [wsId]: res?.data || [] }));
    } catch {}
  };

  const handleAddMember = async (wsId, userId, role) => {
    await addMember(wsId, userId, role);
    showToast("success", "Member added!");
    const res = await getMembers(wsId);
    setMembersMap(m => ({ ...m, [wsId]: res?.data || [] }));
  };

  const handleRemoveMember = async (confirmation) => {
    if (!removeMemberModal) return;
    setRemovingMember(true);
    try {
      await removeMember(removeMemberModal.wsId, removeMemberModal.userId, confirmation);
      showToast("success", "Member removed.");
      const res = await getMembers(removeMemberModal.wsId);
      setMembersMap(m => ({ ...m, [removeMemberModal.wsId]: res?.data || [] }));
      setRemoveMemberModal(null);
    } catch (e) { showToast("error", e.message || "Remove failed."); }
    finally { setRemovingMember(false); }
  };

  return (
    <OrgLayout>
      <AnimatePresence>{toast && <Toast toast={toast} />}</AnimatePresence>

      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-8">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <p className="text-[12.5px] text-[#e5604a] mb-1" style={{ fontFamily: "var(--font-sans)" }}>Organizer / Workspaces</p>
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>My Workspaces</h1>
            <div className="flex gap-2">
              <RefreshButton onClick={load} loading={loading} />
              {isVerified && (
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={() => setShowCreate(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-xs text-white"
                  style={{ background: "#f67963", fontFamily: "var(--font-sans)" }}>
                  <Plus className="w-3.5 h-3.5" /> New Workspace
                </motion.button>
              )}
            </div>
          </div>
        </motion.div>

        {!isVerified && (
          <div className="mb-6 p-4 rounded-xl border border-[#e8912d30] bg-[#e8912d08] flex items-center gap-3">
            <span className="text-[#e8912d]">⚠️</span>
            <p className="text-[12px] text-[#4b4b66]" style={{ fontFamily: "var(--font-sans)" }}>Organization verification required to create workspaces.</p>
          </div>
        )}

        {loading && workspaces.length === 0 ? (
          <div className="flex justify-center py-20">
            <OrbitSpinner size={44} />
          </div>
        ) : workspaces.length === 0 ? (
          <EmptyRobot title="No workspaces yet" text="A workspace is your company or team space. Create one to add projects and invite people." action={<>{isVerified && (
              <motion.button whileHover={{ scale: 1.02 }} onClick={() => setShowCreate(true)}
                className="px-5 py-2.5 rounded-xl font-bold text-xs text-white"
                style={{ background: "#f67963", fontFamily: "var(--font-sans)" }}>Create First Workspace</motion.button>
            )}</>} className="py-16" />
        ) : (
          <div className="space-y-4">
            {workspaces.map((ws, i) => (
              <motion.div key={ws._id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                className="rounded-2xl border border-[#ececf3] bg-[#ffffff] overflow-hidden hover:border-[#f6796322] transition-all"
                style={{ boxShadow: "0 4px 24px #16132e18" }}>
                <div className="h-[2px]" style={{ background: "linear-gradient(90deg,#f67963,#3b2fa8,transparent)" }} />

                <div className="flex items-center gap-4 p-5">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#f67963] to-[#3b2fa8] flex items-center justify-center text-sm font-extrabold text-white flex-shrink-0"
                    style={{ fontFamily: "var(--font-display)" }}>{ws.name?.charAt(0)}</div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-extrabold text-[#16132e]">{ws.name}</p>
                      <span className="text-[12px] px-2 py-0.5 rounded-full border font-bold"
                        style={{ color: ws.status === "ACTIVE" ? "#f67963" : "#e8912d", borderColor: ws.status === "ACTIVE" ? "#f6796330" : "#e8912d30", background: ws.status === "ACTIVE" ? "#f6796310" : "#e8912d10", fontFamily: "var(--font-sans)" }}>
                        {ws.status || "ACTIVE"}
                      </span>
                    </div>
                    {/* ✅ Fixed copy — text stays visible */}
                    <div className="flex items-center gap-1">
                      <span className="text-[12.5px] text-[#64647d] font-mono select-all">ID: {ws._id}</span>
                      <CopyBtn text={ws._id} />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      onClick={() => setAddMemberModal({ wsId: ws._id, wsName: ws.name })}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#7b72d430] text-[#7b72d4] hover:bg-[#7b72d410] transition-all text-[12.5px] font-bold"
                      style={{ fontFamily: "var(--font-sans)" }}>
                      <UserPlus className="w-3.5 h-3.5" /> Add
                    </motion.button>

                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      onClick={() => toggleExpand(ws._id)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#ececf3] text-[#64647d] hover:text-[#e5604a] hover:border-[#f6796333] transition-all text-[12.5px] font-bold"
                      style={{ fontFamily: "var(--font-sans)" }}>
                      <Users className="w-3.5 h-3.5" />
                      <span>{membersMap[ws._id]?.length ?? "—"}</span>
                      {expandedWs === ws._id ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </motion.button>

                    <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}
                      onClick={() => setDeleteWsModal(ws)}
                      className="w-8 h-8 rounded-xl border border-[#ececf3] flex items-center justify-center text-[#64647d] hover:text-[#e5484d] hover:border-[#e5484d33] transition-all">
                      <Trash2 className="w-3.5 h-3.5" />
                    </motion.button>
                  </div>
                </div>

                {/* Members list */}
                <AnimatePresence>
                  {expandedWs === ws._id && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden border-t border-[#ececf3]">
                      <div className="p-4">
                        <p className="text-[12.5px] text-[#64647d] mb-3" style={{ fontFamily: "var(--font-sans)" }}>Members</p>
                        {(membersMap[ws._id] || []).length === 0 ? (
                          <p className="text-[12px] text-[#8d8da6] text-center py-3" style={{ fontFamily: "var(--font-sans)" }}>No members yet</p>
                        ) : (
                          <div className="space-y-2">
                            {(membersMap[ws._id] || []).map(m => {
                              const rc = ROLE_COLORS[m.role] || "#4b4b66";
                              return (
                                <div key={m._id} className="flex items-center gap-3 p-3 rounded-xl bg-[#f7f6fb] border border-[#ececf3]">
                                  <div className="w-8 h-8 rounded-xl flex items-center justify-center text-[12px] font-extrabold text-white flex-shrink-0"
                                    style={{ background: rc, fontFamily: "var(--font-display)" }}>
                                    {m.userId?.name?.charAt(0) || "?"}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-xs font-bold text-[#16132e] truncate">{m.userId?.name || "Unknown"}</p>
                                    <p className="text-[12.5px] text-[#64647d] truncate" style={{ fontFamily: "var(--font-sans)" }}>{m.userId?.email || "—"}</p>
                                  </div>
                                  <span className="text-[12px] px-2 py-0.5 rounded-full border font-bold flex-shrink-0"
                                    style={{ color: rc, borderColor: `${rc}30`, background: `${rc}10`, fontFamily: "var(--font-sans)" }}>{m.role}</span>
                                  {m.role !== "OWNER" && (
                                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                                      onClick={() => setRemoveMemberModal({ wsId: ws._id, userId: m.userId?._id, name: m.userId?.name })}
                                      className="w-7 h-7 rounded-lg border border-[#ececf3] flex items-center justify-center text-[#64647d] hover:text-[#e5484d] hover:border-[#e5484d33] transition-all flex-shrink-0">
                                      <X className="w-3 h-3" />
                                    </motion.button>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showCreate && <CreateModal onClose={() => setShowCreate(false)} onCreate={handleCreate} />}
        {deleteWsModal && (
          <TypedDeleteModal
            title="Delete Workspace"
            itemName={deleteWsModal.name}
            description={`Permanently delete "${deleteWsModal.name}"? All members, projects, analytics data, and workspace notifications will be removed.`}
            deleting={loading}
            onCancel={() => setDeleteWsModal(null)}
            onConfirm={(confirmation) => handleDeleteWs(deleteWsModal._id, confirmation)}
          />
        )}
        {addMemberModal && (
          <AddMemberModal wsName={addMemberModal.wsName} wsId={addMemberModal.wsId}
            onClose={() => setAddMemberModal(null)} onAdd={handleAddMember} />
        )}
        {removeMemberModal && (
          <TypedDeleteModal
            title="Remove Member"
            itemName={removeMemberModal.name}
            description={`Permanently remove "${removeMemberModal.name}" from this workspace? They will lose access immediately.`}
            confirmLabel="Remove Member"
            deleting={removingMember}
            onCancel={() => !removingMember && setRemoveMemberModal(null)}
            onConfirm={handleRemoveMember}
          />
        )}
      </AnimatePresence>
    </OrgLayout>
  );
};

export default OrgWorkspaces;
