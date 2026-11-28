// src/organizer/pages/OrgProjects.jsx
import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FolderKanban, Plus, X, RefreshCw, Copy, Eye, EyeOff,
  Key, Trash2, Check, Pencil, ChevronDown, ChevronUp,
  Terminal, Code2, Globe, Download, AlertTriangle, FileCode2
} from "lucide-react";
import EmptyRobot from "../components/EmptyRobot";
import OrgLayout from "../components/OrgLayout";
import ApiKeySetupModal from "../components/ApiKeySetupModal";
import SdkSetupDrawer from "../components/SdkSetupDrawer";
import { useOrgApi } from "../hooks/useOrgApi";
import { useAuth } from "../../hooks/useAuth";
import TypedDeleteModal from "../../components/TypedDeleteModal";
import RefreshButton from "../../components/ui/RefreshButton";
import { OrbitSpinner } from "../../components/ui/InsightLoader";

const BASE_URL = import.meta.env.VITE_BACKEND_API_URL;

const normalizeDomainInput = (value = "") => {
  const text = String(value || "").trim();
  if (!text) return "";

  const wildcard = text.startsWith("*.");
  const raw = wildcard ? text.slice(2) : text;

  try {
    const parsed = new URL(raw.includes("://") ? raw : `https://${raw}`);
    const host = parsed.host.toLowerCase().replace(/:\d+$/, "");
    return wildcard ? `*.${host}` : host;
  } catch {
    const host = raw
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .split("/")[0]
      .replace(/:\d+$/, "");
    return host ? (wildcard ? `*.${host}` : host) : "";
  }
};

const parseDomainsInput = (value = "") =>
  Array.from(
    new Set(
      String(value || "")
        .split(",")
        .map((item) => normalizeDomainInput(item))
        .filter(Boolean)
    )
  );

const validateDomainsInput = (value = "") => {
  const items = String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  const invalid = items.filter((item) => !normalizeDomainInput(item));
  return {
    normalized: parseDomainsInput(value),
    invalid,
  };
};

const DomainHelper = ({ value, accent = "#3b2fa8" }) => {
  const { normalized, invalid } = validateDomainsInput(value);
  const hasDomains = normalized.length > 0;

  return (
    <div className="mt-2 rounded-xl border border-[#ececf3] bg-[#f7f6fb] p-3">
      <p className="text-[12.5px] leading-relaxed text-[#4b4b66]" style={{ fontFamily: "var(--font-sans)" }}>
        Leave blank to allow events from any client domain. Use exact hosts like `app.example.com`
        or wildcards like `*.example.com`. Protocols and paths are removed automatically.
      </p>

      {invalid.length > 0 && (
        <p
          className="mt-2 text-[12.5px] leading-relaxed text-[#e5484d]"
          style={{ fontFamily: "var(--font-sans)" }}
        >
          Invalid entries: {invalid.join(", ")}
        </p>
      )}

      <div className="mt-2 flex flex-wrap gap-2">
        {hasDomains ? (
          normalized.map((domain) => (
            <span
              key={domain}
              className="rounded-full border px-2.5 py-1 text-[12px] font-bold"
              style={{
                borderColor: `${accent}30`,
                background: `${accent}12`,
                color: accent,
                fontFamily: "var(--font-sans)",
              }}
            >
              {domain}
            </span>
          ))
        ) : (
          <span
            className="rounded-full border px-2.5 py-1 text-[12px] font-bold"
            style={{
              borderColor: "#f6796330",
              background: "#f6796312",
              color: "#e5604a",
              fontFamily: "var(--font-sans)",
            }}
          >
            Allow All Domains
          </span>
        )}
      </div>
    </div>
  );
};

/* ── Toast ─────────────────────────────────────────── */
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

/* ── Copy Button ────────────────────────────────────── */
const CopyBtn = ({ text, label = "Copy" }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = (e) => {
    e?.stopPropagation();
    const doCopy = () => {
      const el = document.createElement("textarea");
      el.value = text; el.style.cssText = "position:fixed;top:-9999px;opacity:0";
      document.body.appendChild(el); el.select(); document.execCommand("copy"); document.body.removeChild(el);
      setCopied(true); setTimeout(() => setCopied(false), 2000);
    };
    try { navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }).catch(doCopy); } catch { doCopy(); }
  };
  return (
    <motion.button type="button" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleCopy}
      className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-all flex-shrink-0"
      style={{ color: copied ? "#f67963" : "#64647d", borderColor: copied ? "#f6796330" : "#ececf3", background: copied ? "#f6796315" : "transparent", fontFamily: "var(--font-sans)" }}>
      {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
      <span className="text-[12px]">{copied ? "Copied!" : label}</span>
    </motion.button>
  );
};

/* ── API Key Display + Setup Guide ─────────────────── */
const ApiKeyDisplay = ({ apiKey, projectId, projectName, onClose }) => {
  const [show, setShow]     = useState(true); // show by default since one-time
  const [activeTab, setActiveTab] = useState("html");
  const [copied, setCopied] = useState(false);

  // Download .env file
  const downloadEnv = () => {
    const content = `# InsightFlow Configuration
# Project: ${projectName}
# Generated: ${new Date().toLocaleString()}
# ⚠️ Keep this file secret — do NOT commit to git

VITE_INSIGHTFLOW_API_KEY=${apiKey}
VITE_INSIGHTFLOW_PROJECT_ID=${projectId}
VITE_INSIGHTFLOW_ENDPOINT=${BASE_URL}/api/ingest/event
`;
    const blob = new Blob([content], { type: "text/plain" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = `.env.insightflow`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Download setup file
  const downloadSetup = (type) => {
    const filename = type === "html" ? "insightflow.js" : "insightflow.js";
    const content  = type === "html" ? htmlSnippet : reactSnippet;
    const blob = new Blob([content], { type: "text/javascript" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyAll = (e) => {
    e?.stopPropagation();
    const doCopy = () => {
      const el = document.createElement("textarea");
      el.value = apiKey; el.style.cssText = "position:fixed;top:-9999px;opacity:0";
      document.body.appendChild(el); el.select(); document.execCommand("copy"); document.body.removeChild(el);
      setCopied(true); setTimeout(() => setCopied(false), 2000);
    };
    try { navigator.clipboard.writeText(apiKey).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }).catch(doCopy); } catch { doCopy(); }
  };

  const htmlSnippet = `/* =========================================
   InsightFlow Analytics — Vanilla JS Setup
   Project: ${projectName}
   ========================================= */

const INSIGHTFLOW = {
  apiKey:    "${apiKey}",
  projectId: "${projectId}",
  endpoint:  "${BASE_URL}/api/ingest/event",

  // Get or create anonymous ID
  getAnonId() {
    let id = localStorage.getItem("_piq_anon");
    if (!id) {
      id = "anon_" + crypto.randomUUID?.() || Math.random().toString(36).slice(2);
      localStorage.setItem("_piq_anon", id);
    }
    return id;
  },

  // Track any event
  track(eventName, properties = {}) {
    fetch(this.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": this.apiKey,
      },
      body: JSON.stringify({
        projectId:   this.projectId,
        eventName,
        userId:      localStorage.getItem("_piq_user") || null,
        anonymousId: this.getAnonId(),
        properties:  {
          ...properties,
          page:      window.location.pathname,
          referrer:  document.referrer,
          timestamp: new Date().toISOString(),
        },
      }),
    }).catch(() => {}); // silent fail — never break your app
  },

  // Call after user logs in
  identify(userId) {
    localStorage.setItem("_piq_user", userId);
    this.track("identify", { userId });
  },
};

// Auto-track page views
INSIGHTFLOW.track("page_view");

/* ── Usage Examples ──────────────────────────
INSIGHTFLOW.track("button_click", { id: "signup_cta" });
INSIGHTFLOW.track("purchase",     { amount: 499, plan: "pro" });
INSIGHTFLOW.track("form_submit",  { form: "contact" });
INSIGHTFLOW.identify("user_123"); // after login
─────────────────────────────────────────── */`;

  const reactSnippet = `/* =========================================
   InsightFlow Analytics — React / Next.js Setup
   Project: ${projectName}
   ========================================= */

// 1️⃣  Save this as: src/lib/insightflow.js
//     Add to .env: VITE_INSIGHTFLOW_API_KEY=${apiKey}
//                  VITE_INSIGHTFLOW_PROJECT_ID=${projectId}

const CONFIG = {
  apiKey:    import.meta.env.VITE_INSIGHTFLOW_API_KEY    || "${apiKey}",
  projectId: import.meta.env.VITE_INSIGHTFLOW_PROJECT_ID || "${projectId}",
  endpoint:  import.meta.env.VITE_INSIGHTFLOW_ENDPOINT   || "${BASE_URL}/api/ingest/event",
};

function getAnonId() {
  let id = localStorage.getItem("_piq_anon");
  if (!id) {
    id = "anon_" + Math.random().toString(36).slice(2, 11);
    localStorage.setItem("_piq_anon", id);
  }
  return id;
}

export function track(eventName, properties = {}) {
  fetch(CONFIG.endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": CONFIG.apiKey,
    },
    body: JSON.stringify({
      projectId:   CONFIG.projectId,
      eventName,
      userId:      localStorage.getItem("_piq_user") || null,
      anonymousId: getAnonId(),
      properties:  {
        ...properties,
        page: window.location.pathname,
      },
    }),
  }).catch(() => {});
}

export function identify(userId) {
  localStorage.setItem("_piq_user", String(userId));
  track("identify", { userId });
}

/* ─────────────────────────────────────────────
   2️⃣  Use anywhere in your React app:

   import { track, identify } from "../lib/insightflow";

   // In useEffect for page views:
   useEffect(() => { track("page_view"); }, []);

   // On button click:
   <button onClick={() => track("signup_click", { plan: "pro" })}>
     Sign Up
   </button>

   // After login:
   identify(user.id);
   track("login", { method: "google" });

   // In React Router for SPA navigation:
   const location = useLocation();
   useEffect(() => { track("page_view", { path: location.pathname }); }, [location]);
───────────────────────────────────────────── */`;

  const TABS = [
    { id: "html",  label: "HTML / Vanilla JS", icon: Globe },
    { id: "react", label: "React / Next.js",   icon: FileCode2 },
  ];

  return (
    <motion.div className="fixed inset-0 z-[9999] flex items-center justify-center px-4 py-6"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-[#16132e]/45" />
      <motion.div className="relative w-full max-w-2xl rounded-2xl overflow-hidden"
        style={{ background: "linear-gradient(135deg,#ffffff 0%,#ffffff 100%)", border: "1px solid #e8912d33", boxShadow: "0 0 80px #e8912d08, 0 20px 80px #16132e2b", maxHeight: "92vh", overflowY: "auto" }}
        initial={{ scale: 0.92, y: 24 }} animate={{ scale: 1, y: 0 }}>

        {/* Rainbow top bar */}
        <div className="h-[3px] w-full" style={{ background: "linear-gradient(90deg,#e8912d,#e5484d,#7b72d4,#3b2fa8,#f67963)" }} />

        <div className="p-6">

          {/* Header */}
          <div className="flex items-start gap-4 mb-5">
            <div className="w-12 h-12 rounded-2xl bg-[#e8912d15] border border-[#e8912d30] flex items-center justify-center flex-shrink-0">
              <Key className="w-6 h-6 text-[#e8912d]" />
            </div>
            <div className="flex-1">
              <h3 className="text-base font-extrabold text-[#16132e] mb-1" style={{ fontFamily: "var(--font-display)" }}>
                API Key Generated — {projectName}
              </h3>
              <div className="flex items-center gap-2 p-2 rounded-xl border border-[#e5484d30] bg-[#e5484d08]">
                <AlertTriangle className="w-3.5 h-3.5 text-[#e5484d] flex-shrink-0" />
                <p className="text-[12.5px] text-[#e5484d]" style={{ fontFamily: "var(--font-sans)" }}>
                  This key is shown ONLY ONCE. Copy it now or download the .env file.
                </p>
              </div>
            </div>
          </div>

          {/* API Key box */}
          <div className="p-4 rounded-2xl bg-[#f7f6fb] border border-[#e8912d22] mb-4">
            <div className="flex items-center justify-between gap-2 mb-3">
              <p className="text-[12.5px] text-[#e8912d]" style={{ fontFamily: "var(--font-sans)" }}>
                API Key
              </p>
              <div className="flex items-center gap-2">
                <button onClick={() => setShow(s => !s)} className="w-7 h-7 rounded-lg border border-[#ececf3] flex items-center justify-center text-[#64647d] hover:text-[#4b4b66] transition-colors">
                  {show ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
                <CopyBtn text={apiKey} label="Copy Key" />
              </div>
            </div>
            <code className="block text-[12px] break-all select-all leading-relaxed"
              style={{ color: show ? "#f67963" : "#64647d", fontFamily: "var(--font-sans)" }}>
              {show ? apiKey : "•".repeat(apiKey.length)}
            </code>

            {/* Credentials grid */}
            <div className="grid grid-cols-1 gap-2 mt-4 pt-4 border-t border-[#ececf3]">
              {[
                { label: "Project ID",   value: projectId },
                { label: "Endpoint",     value: `${BASE_URL}/api/ingest/event` },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#ffffff] border border-[#ececf3]">
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] text-[#64647d] mb-0.5" style={{ fontFamily: "var(--font-sans)" }}>{label}</p>
                    <code className="text-[12.5px] text-[#4b4b66] truncate block" style={{ fontFamily: "var(--font-sans)" }}>{value}</code>
                  </div>
                  <CopyBtn text={value} />
                </div>
              ))}
            </div>
          </div>

          {/* Download buttons */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={downloadEnv}
              className="flex items-center justify-center gap-2 py-3 rounded-xl border border-[#f6796330] bg-[#f6796310] text-[#e5604a] font-bold text-[12px] transition-all hover:bg-[#f6796318]"
              style={{ fontFamily: "var(--font-sans)" }}>
              <Download className="w-3.5 h-3.5" /> Download .env
            </motion.button>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => downloadSetup(activeTab)}
              className="flex items-center justify-center gap-2 py-3 rounded-xl border border-[#3b2fa830] bg-[#3b2fa810] text-[#3b2fa8] font-bold text-[12px] transition-all hover:bg-[#3b2fa818]"
              style={{ fontFamily: "var(--font-sans)" }}>
              <Download className="w-3.5 h-3.5" /> Download insightflow.js
            </motion.button>
          </div>

          {/* Setup Guide Tabs */}
          <div className="mb-4">
            <p className="text-[12.5px] text-[#64647d] mb-3" style={{ fontFamily: "var(--font-sans)" }}>
              Setup Guide — choose your stack:
            </p>
            <div className="flex gap-2 mb-3">
              {TABS.map(({ id, label, icon: Icon }) => (
                <button key={id} onClick={() => setActiveTab(id)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-[12px] font-bold border transition-all"
                  style={{ borderColor: activeTab === id ? "#3b2fa850" : "#ececf3", background: activeTab === id ? "#3b2fa815" : "transparent", color: activeTab === id ? "#3b2fa8" : "#64647d", fontFamily: "var(--font-sans)" }}>
                  <Icon className="w-3.5 h-3.5" /> {label}
                </button>
              ))}
            </div>

            {/* Code block */}
            <div className="relative rounded-xl bg-[#f7f6fb] border border-[#ececf3] overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#ececf3]">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#e5484d]" />
                    <div className="w-2.5 h-2.5 rounded-full bg-[#e8912d]" />
                    <div className="w-2.5 h-2.5 rounded-full bg-[#f67963]" />
                  </div>
                  <span className="text-[12.5px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                    {activeTab === "html" ? "insightflow.js" : "src/lib/insightflow.js"}
                  </span>
                </div>
                <CopyBtn text={activeTab === "html" ? htmlSnippet : reactSnippet} label="Copy Code" />
              </div>
              <pre className="p-4 text-[12.5px] text-[#4b4b66] overflow-x-auto leading-relaxed max-h-56"
                style={{ fontFamily: "var(--font-sans)" }}>
                {activeTab === "html" ? htmlSnippet : reactSnippet}
              </pre>
            </div>
          </div>

          {/* Quick steps */}
          <div className="space-y-2 mb-5">
            {(activeTab === "html" ? [
              "Copy the code above or download insightflow.js",
              "Add <script src='insightflow.js'></script> before </body>",
              "INSIGHTFLOW.track('page_view') is called automatically",
              "Use INSIGHTFLOW.track('event_name', { props }) anywhere",
            ] : [
              "Download .env file → add to your project root",
              "Save insightflow.js as src/lib/insightflow.js",
              "import { track } from '../lib/insightflow' in your components",
              "Call track('page_view') in useEffect on app start",
            ]).map((step, i) => (
              <div key={i} className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full flex items-center justify-center text-[12px] font-extrabold text-white flex-shrink-0 mt-0.5"
                  style={{ background: ["#e8912d","#3b2fa8","#7b72d4","#f67963"][i], fontFamily: "var(--font-display)" }}>
                  {i + 1}
                </span>
                <p className="text-[12px] text-[#4b4b66] leading-relaxed" style={{ fontFamily: "var(--font-sans)" }}>{step}</p>
              </div>
            ))}
          </div>

          {/* Confirm button */}
          <motion.button whileHover={{ scale: 1.02, boxShadow: "0 0 20px #f6796333" }} whileTap={{ scale: 0.98 }} onClick={onClose}
            className="w-full py-3 rounded-xl font-extrabold text-sm text-white"
            style={{ background: "linear-gradient(135deg,#f67963,#3b2fa8)", fontFamily: "var(--font-display)" }}>
            ✅ I've Saved My API Key — Continue
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};

/* ── Create Modal ───────────────────────────────────── */
const CreateProjectModal = ({ workspaces, onClose, onCreate }) => {
  const [form, setForm] = useState({ workspaceId: workspaces[0]?._id || "", name: "", domains: "" });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const handleCreate = async () => {
    if (!form.workspaceId || !form.name.trim()) { setErr("Workspace and project name required."); return; }
    const { normalized, invalid } = validateDomainsInput(form.domains);
    if (invalid.length) {
      setErr(`Invalid domain entries: ${invalid.join(", ")}`);
      return;
    }
    setSaving(true);
    try {
      await onCreate(form.workspaceId, form.name.trim(), normalized);
      onClose();
    } catch (e) { setErr(e.message || "Failed to create."); }
    finally { setSaving(false); }
  };

  return (
    <motion.div className="fixed inset-0 z-[9999] flex items-center justify-center px-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-[#16132e]/45" onClick={onClose} />
      <motion.div className="relative w-full max-w-md rounded-2xl overflow-hidden"
        initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
        style={{ background: "linear-gradient(135deg,#f7f6fb,#ffffff)", border: "1px solid #3b2fa822", boxShadow: "0 0 60px #3b2fa808, 0 20px 60px #16132e2b" }}>
        <div className="h-[2px] bg-gradient-to-r from-[#3b2fa8] via-[#f67963] to-transparent" />
        <div className="p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>New Project</h3>
            <button onClick={onClose} className="w-8 h-8 rounded-xl border border-[#ececf3] flex items-center justify-center text-[#64647d] hover:text-[#4b4b66]"><X className="w-4 h-4" /></button>
          </div>
          {err && <div className="mb-4 px-3 py-2.5 rounded-xl border border-[#e5484d30] bg-[#e5484d08] text-[12px] text-[#e5484d]" style={{ fontFamily: "var(--font-sans)" }}>❌ {err}</div>}
          <div className="space-y-4">
            <div>
              <label className="block text-[12.5px] text-[#64647d] mb-2" style={{ fontFamily: "var(--font-sans)" }}>Workspace</label>
              <select className="w-full bg-[#f7f6fb] border border-[#ececf3] rounded-xl px-4 py-3 text-[#16132e] focus:outline-none focus:border-[#3b2fa844] text-sm"
                style={{ fontFamily: "var(--font-sans)" }} value={form.workspaceId}
                onChange={e => setForm(f => ({ ...f, workspaceId: e.target.value }))}>
                {workspaces.map(ws => <option key={ws._id} value={ws._id} style={{ background: "#f7f6fb" }}>{ws.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[12.5px] text-[#64647d] mb-2" style={{ fontFamily: "var(--font-sans)" }}>Project Name</label>
              <input className="w-full bg-[#f7f6fb] border border-[#ececf3] rounded-xl px-4 py-3 text-[#16132e] placeholder:text-[#8d8da6] focus:outline-none focus:border-[#3b2fa844] text-sm"
                style={{ fontFamily: "var(--font-sans)" }} placeholder="My Web App" value={form.name}
                onChange={e => { setForm(f => ({ ...f, name: e.target.value })); setErr(""); }} autoFocus />
            </div>
            <div>
              <label className="block text-[12.5px] text-[#64647d] mb-2" style={{ fontFamily: "var(--font-sans)" }}>
                Allowed Domains <span className="font-normal text-[#8d8da6]">(optional, comma separated)</span>
              </label>
              <input className="w-full bg-[#f7f6fb] border border-[#ececf3] rounded-xl px-4 py-3 text-[#16132e] placeholder:text-[#8d8da6] focus:outline-none focus:border-[#3b2fa844] text-sm"
                style={{ fontFamily: "var(--font-sans)" }} placeholder="app.example.com, *.client.com"
                value={form.domains} onChange={e => { setForm(f => ({ ...f, domains: e.target.value })); setErr(""); }} />
              <DomainHelper value={form.domains} accent="#3b2fa8" />
            </div>
          </div>
          <div className="flex gap-3 mt-5">
            <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-[#ececf3] text-[#4b4b66] text-xs" style={{ fontFamily: "var(--font-sans)" }}>Cancel</button>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleCreate} disabled={saving}
              className="flex-1 py-2.5 rounded-xl font-bold text-xs text-white disabled:opacity-50"
              style={{ background: "#f67963", fontFamily: "var(--font-sans)" }}>
              {saving ? "Creating..." : "Create Project"}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

/* ── Edit Modal ─────────────────────────────────────── */
const EditProjectModal = ({ project, onClose, onSave }) => {
  const [name, setName]       = useState(project.name);
  const [domains, setDomains] = useState(project.allowedDomains?.join(", ") || "");
  const [saving, setSaving]   = useState(false);
  const [err, setErr]         = useState("");

  const handleSave = async () => {
    if (!name.trim()) { setErr("Project name required."); return; }
    const { normalized, invalid } = validateDomainsInput(domains);
    if (invalid.length) {
      setErr(`Invalid domain entries: ${invalid.join(", ")}`);
      return;
    }
    setSaving(true);
    try {
      await onSave(project._id, { name: name.trim(), allowedDomains: normalized });
      onClose();
    } catch (e) { setErr(e.message || "Failed to update."); }
    finally { setSaving(false); }
  };

  return (
    <motion.div className="fixed inset-0 z-[9999] flex items-center justify-center px-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-[#16132e]/45" onClick={onClose} />
      <motion.div className="relative w-full max-w-md rounded-2xl overflow-hidden"
        initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
        style={{ background: "linear-gradient(135deg,#f7f6fb,#ffffff)", border: "1px solid #7b72d422", boxShadow: "0 0 60px #7b72d408, 0 20px 60px #16132e2b" }}>
        <div className="h-[2px] bg-gradient-to-r from-[#7b72d4] via-[#3b2fa8] to-transparent" />
        <div className="p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>Edit Project</h3>
            <button onClick={onClose} className="w-8 h-8 rounded-xl border border-[#ececf3] flex items-center justify-center text-[#64647d] hover:text-[#4b4b66]"><X className="w-4 h-4" /></button>
          </div>
          {err && <div className="mb-4 px-3 py-2.5 rounded-xl border border-[#e5484d30] bg-[#e5484d08] text-[12px] text-[#e5484d]" style={{ fontFamily: "var(--font-sans)" }}>❌ {err}</div>}
          <div className="space-y-4">
            <div>
              <label className="block text-[12.5px] text-[#64647d] mb-2" style={{ fontFamily: "var(--font-sans)" }}>Project Name</label>
              <input className="w-full bg-[#f7f6fb] border border-[#ececf3] rounded-xl px-4 py-3 text-[#16132e] placeholder:text-[#8d8da6] focus:outline-none focus:border-[#7b72d444] text-sm"
                style={{ fontFamily: "var(--font-sans)" }} value={name}
                onChange={e => { setName(e.target.value); setErr(""); }} autoFocus />
            </div>
            <div>
              <label className="block text-[12.5px] text-[#64647d] mb-2" style={{ fontFamily: "var(--font-sans)" }}>
                Allowed Domains <span className="font-normal text-[#8d8da6]">(optional, comma separated)</span>
              </label>
              <input className="w-full bg-[#f7f6fb] border border-[#ececf3] rounded-xl px-4 py-3 text-[#16132e] placeholder:text-[#8d8da6] focus:outline-none focus:border-[#7b72d444] text-sm"
                style={{ fontFamily: "var(--font-sans)" }} placeholder="app.example.com, *.client.com"
                value={domains} onChange={e => { setDomains(e.target.value); setErr(""); }} />
              <DomainHelper value={domains} accent="#7b72d4" />
            </div>
          </div>
          <div className="flex gap-3 mt-5">
            <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-[#ececf3] text-[#4b4b66] text-xs" style={{ fontFamily: "var(--font-sans)" }}>Cancel</button>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleSave} disabled={saving}
              className="flex-1 py-2.5 rounded-xl font-bold text-xs text-white disabled:opacity-50"
              style={{ background: "#7b72d4", fontFamily: "var(--font-sans)" }}>
              {saving ? "Saving..." : "Save Changes"}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

/* ── Inline Integration Guide ───────────────────────── */
const IntegrationGuide = ({ project }) => {
  const [open, setOpen]         = useState(false);
  const [activeTab, setActiveTab] = useState("html");

  const htmlSnippet = `INSIGHTFLOW.track("page_view");
INSIGHTFLOW.track("button_click", { id: "cta" });
INSIGHTFLOW.identify("user_123"); // after login`;

  const reactSnippet = `import { track, identify } from "../lib/insightflow";

useEffect(() => { track("page_view"); }, []);
<button onClick={() => track("signup_click")}>Sign Up</button>
identify(user.id); // after login`;

  return (
    <div className="mt-3 rounded-xl border border-[#ececf3] overflow-hidden">
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-[#16132e04] transition-colors">
        <div className="flex items-center gap-2">
          <Terminal className="w-3.5 h-3.5 text-[#3b2fa8]" />
          <span className="text-[12.5px] text-[#4b4b66] font-bold" style={{ fontFamily: "var(--font-sans)" }}>
            Integration Guide
          </span>
        </div>
        {open ? <ChevronUp className="w-3.5 h-3.5 text-[#64647d]" /> : <ChevronDown className="w-3.5 h-3.5 text-[#64647d]" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-[#ececf3]">
            <div className="p-3 space-y-3">
              {/* Tabs */}
              <div className="flex gap-2">
                {[{ id: "html", label: "HTML" }, { id: "react", label: "React" }].map(t => (
                  <button key={t.id} onClick={() => setActiveTab(t.id)}
                    className="px-3 py-1.5 rounded-lg text-[12.5px] font-bold border transition-all"
                    style={{ borderColor: activeTab === t.id ? "#3b2fa850" : "#ececf3", background: activeTab === t.id ? "#3b2fa815" : "transparent", color: activeTab === t.id ? "#3b2fa8" : "#64647d", fontFamily: "var(--font-sans)" }}>
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Project credentials */}
              {[
                { label: "Project ID", value: project._id },
                { label: "Endpoint",   value: `${BASE_URL}/api/ingest/event` },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between p-2.5 bg-[#f7f6fb] rounded-xl border border-[#ececf3]">
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] text-[#64647d] mb-0.5" style={{ fontFamily: "var(--font-sans)" }}>{label}</p>
                    <code className="text-[12.5px] text-[#e5604a] truncate block" style={{ fontFamily: "var(--font-sans)" }}>{value}</code>
                  </div>
                  <CopyBtn text={value} />
                </div>
              ))}

              {/* Code snippet */}
              <div className="bg-[#f7f6fb] rounded-xl border border-[#ececf3] overflow-hidden">
                <div className="flex items-center justify-between px-3 py-2 border-b border-[#ececf3]">
                  <span className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                    {activeTab === "html" ? "Usage" : "React Usage"}
                  </span>
                  <CopyBtn text={activeTab === "html" ? htmlSnippet : reactSnippet} />
                </div>
                <pre className="p-3 text-[12.5px] text-[#7b72d4] overflow-x-auto leading-relaxed" style={{ fontFamily: "var(--font-sans)" }}>
                  {activeTab === "html" ? htmlSnippet : reactSnippet}
                </pre>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/* ── Main OrgProjects ───────────────────────────────── */
const OrgProjects = () => {
  const { getMyWorkspaces, getProjects, createProject, deleteProject, updateProject, verifySdk, loading } = useOrgApi();
  const { user } = useAuth();
  const [projects, setProjects]       = useState([]);
  const [workspaces, setWorkspaces]   = useState([]);
  const [showCreate, setShowCreate]   = useState(false);
  useEffect(() => { if (new URLSearchParams(window.location.search).get("new")) setShowCreate(true); }, []);
  const [editModal, setEditModal]     = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);
  const [sdkDrawer, setSdkDrawer]     = useState(null); // project object
  const [apiKeyData, setApiKeyData]   = useState(null); // { apiKey, projectId, projectName }
  const [toast, setToast]             = useState(null);

  const isVerified = user?.verificationStatus === "VERIFIED";
  const showToast  = (type, msg) => { setToast({ type, msg }); setTimeout(() => setToast(null), 3000); };

  const load = useCallback(async () => {
    try {
      const [proj, ws] = await Promise.all([getProjects(), getMyWorkspaces()]);
      setProjects(proj?.data || []);
      setWorkspaces(ws?.data || []);
    } catch {}
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const timer = setInterval(() => {
      load();
    }, 60000);

    return () => clearInterval(timer);
  }, [load]);

  const handleCreate = async (workspaceId, name, domains) => {
    const res = await createProject(workspaceId, name, domains);
    if (res?.data?.apiKey) {
      setApiKeyData({ apiKey: res.data.apiKey, projectId: res.data.project?._id, projectName: name });
    }
    showToast("success", "Project created!");
    load();
  };

  const handleDelete = async (id, confirmation) => {
    try {
      await deleteProject(id, confirmation);
      showToast("success", "Project deleted.");
      setDeleteModal(null);
      load();
    } catch (e) { showToast("error", e.message || "Delete failed."); }
  };

  const handleEdit = async (id, data) => {
    try {
      await updateProject(id, data);
      showToast("success", "Project updated!");
      setEditModal(null);
      load();
    } catch (e) { showToast("error", e.message || "Update failed."); }
  };

  return (
    <OrgLayout>
      <AnimatePresence>{toast && <Toast toast={toast} />}</AnimatePresence>

      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-8">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <p className="text-[12.5px] text-[#e5604a] mb-1" style={{ fontFamily: "var(--font-sans)" }}>Organizer / Projects</p>
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>Projects</h1>
            <div className="flex gap-2">
              <RefreshButton onClick={load} loading={loading} />
              {isVerified && workspaces.length > 0 && (
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={() => setShowCreate(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-xs text-white"
                  style={{ background: "#f67963", fontFamily: "var(--font-sans)" }}>
                  <Plus className="w-3.5 h-3.5" /> New Project
                </motion.button>
              )}
            </div>
          </div>
        </motion.div>

        {!isVerified && (
          <div className="mb-6 p-4 rounded-xl border border-[#e8912d30] bg-[#e8912d08] flex items-center gap-3">
            <span className="text-[#e8912d]">⚠️</span>
            <p className="text-[12px] text-[#4b4b66]" style={{ fontFamily: "var(--font-sans)" }}>Verification required to create projects.</p>
          </div>
        )}

        {loading && projects.length === 0 ? (
          <div className="flex justify-center py-20">
            <OrbitSpinner size={44} />
          </div>
        ) : projects.length === 0 ? (
          <EmptyRobot title="No projects yet" text="A project is one website or app. Create one to get your API key and tracking script." action={<>{isVerified && workspaces.length > 0 && (
              <motion.button whileHover={{ scale: 1.02 }} onClick={() => setShowCreate(true)}
                className="mt-2 px-5 py-2.5 rounded-xl font-bold text-xs text-white"
                style={{ background: "#f67963", fontFamily: "var(--font-sans)" }}>
                Create First Project
              </motion.button>
            )}</>} className="py-16" />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {projects.map((proj, i) => (
              <motion.div key={proj._id}
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                className="rounded-2xl border border-[#ececf3] bg-[#ffffff] overflow-hidden hover:border-[#3b2fa822] transition-all"
                style={{ boxShadow: "0 4px 24px #16132e18" }}>
                <div className="h-[2px]" style={{ background: "linear-gradient(90deg,#3b2fa8,#f67963,transparent)" }} />
                <div className="p-5">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#3b2fa8] to-[#f67963] flex items-center justify-center text-sm font-extrabold text-white flex-shrink-0"
                        style={{ fontFamily: "var(--font-display)" }}>{proj.name?.charAt(0)}</div>
                      <div>
                        <p className="text-sm font-extrabold text-[#16132e]">{proj.name}</p>
                        <p className="text-[12.5px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                          {proj.createdAt ? new Date(proj.createdAt).toLocaleDateString() : "—"}
                        </p>
                      </div>
                    </div>
                    <span className="text-[12px] px-2 py-0.5 rounded-full border font-bold flex-shrink-0"
                      style={{ color: proj.status === "ACTIVE" ? "#f67963" : "#e8912d", borderColor: proj.status === "ACTIVE" ? "#f6796330" : "#e8912d30", background: proj.status === "ACTIVE" ? "#f6796310" : "#e8912d10", fontFamily: "var(--font-sans)" }}>
                      {proj.status || "ACTIVE"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#f7f6fb] border border-[#ececf3] mb-3">
                    <div>
                      <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                        Detected Category
                      </p>
                      <p className="text-[12px] text-[#4b4b66]" style={{ fontFamily: "var(--font-sans)" }}>
                        {proj.categoryLabel || "General Web App"}
                      </p>
                    </div>
                    <span className="text-[12px] px-2 py-1 rounded-full border border-[#3b2fa820] bg-[#3b2fa808] text-[#3b2fa8]" style={{ fontFamily: "var(--font-sans)" }}>
                      {proj.categoryConfidence || 0}% confidence
                    </span>
                  </div>

                  {typeof proj.recentHealthScore === "number" && (
                    <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#f7f6fb] border border-[#ececf3] mb-3">
                      <div>
                        <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                          Health Score
                        </p>
                        <p className="text-[12.5px] text-[#4b4b66]" style={{ fontFamily: "var(--font-sans)" }}>
                          {proj.recentHealthLabel || "Live pulse"}
                        </p>
                      </div>
                      <div className="px-3 py-1 rounded-xl border text-[12px] font-extrabold"
                        style={{
                          color: proj.recentHealthScore >= 70 ? "#f67963" : proj.recentHealthScore >= 40 ? "#e8912d" : "#e5484d",
                          borderColor: proj.recentHealthScore >= 70 ? "#f6796330" : proj.recentHealthScore >= 40 ? "#e8912d30" : "#e5484d30",
                          background: proj.recentHealthScore >= 70 ? "#f6796310" : proj.recentHealthScore >= 40 ? "#e8912d10" : "#e5484d10",
                          fontFamily: "var(--font-display)"
                        }}>
                        {proj.recentHealthScore}/100
                      </div>
                    </div>
                  )}

                  {/* Project ID */}
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#f7f6fb] border border-[#ececf3] mb-3">
                    <FolderKanban className="w-3 h-3 text-[#64647d] flex-shrink-0" />
                    <p className="text-[12.5px] text-[#64647d] flex-1 truncate select-all" style={{ fontFamily: "var(--font-sans)" }}>{proj._id}</p>
                    <CopyBtn text={proj._id} />
                  </div>

                  {/* Domains */}
                  {proj.allowedDomains?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {proj.allowedDomains.map(d => (
                        <span key={d} className="text-[12px] px-2 py-0.5 rounded-full border border-[#3b2fa820] bg-[#3b2fa808] text-[#3b2fa8]"
                          style={{ fontFamily: "var(--font-sans)" }}>{d}</span>
                      ))}
                    </div>
                  )}

                  {proj.recentHealthSummary && (
                    <div className="mb-3 p-2.5 rounded-xl border border-[#ececf3] bg-[#ffffff]">
                      <p className="text-[12.5px] text-[#4b4b66] leading-relaxed" style={{ fontFamily: "var(--font-sans)" }}>
                        {proj.recentHealthSummary}
                      </p>
                    </div>
                  )}

                  {/* Action buttons */}
                  <div className="flex gap-2 mb-3">
                    <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                      onClick={() => setEditModal(proj)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border border-[#7b72d430] text-[#7b72d4] hover:bg-[#7b72d410] transition-all text-[12.5px] font-bold"
                      style={{ fontFamily: "var(--font-sans)" }}>
                      <Pencil className="w-3 h-3" /> Edit
                    </motion.button>
                    <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                      onClick={() => setDeleteModal(proj)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border border-[#e5484d30] text-[#e5484d] hover:bg-[#e5484d10] transition-all text-[12.5px] font-bold"
                      style={{ fontFamily: "var(--font-sans)" }}>
                      <Trash2 className="w-3 h-3" /> Delete
                    </motion.button>
                  </div>

                  {/* SDK Setup button */}
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={() => setSdkDrawer(proj)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-[#f6796330] text-[#e5604a] hover:bg-[#f6796310] transition-all text-[12.5px] font-bold"
                    style={{ fontFamily: "var(--font-sans)" }}>
                    <Terminal className="w-3.5 h-3.5" /> SDK Setup & Integration
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showCreate && workspaces.length > 0 && (
          <CreateProjectModal workspaces={workspaces} onClose={() => setShowCreate(false)} onCreate={handleCreate} />
        )}
        {editModal && (
          <EditProjectModal project={editModal} onClose={() => setEditModal(null)} onSave={handleEdit} />
        )}
        {sdkDrawer && (
          <SdkSetupDrawer
            project={sdkDrawer}
            verifySdk={verifySdk}
            onClose={() => setSdkDrawer(null)}
          />
        )}
        {apiKeyData && (
          <ApiKeySetupModal
            apiKey={apiKeyData.apiKey}
            projectId={apiKeyData.projectId}
            projectName={apiKeyData.projectName}
            verifySdk={verifySdk}
            onClose={() => setApiKeyData(null)}
            onVerified={() => { setApiKeyData(null); }}
          />
        )}
        {deleteModal && (
          <TypedDeleteModal
            title="Delete Project"
            itemName={deleteModal.name}
            description={`Permanently delete "${deleteModal.name}"? All analytics data tied to this project will be lost.`}
            deleting={loading}
            onCancel={() => setDeleteModal(null)}
            onConfirm={(confirmation) => handleDelete(deleteModal._id, confirmation)}
          />
        )}
      </AnimatePresence>
    </OrgLayout>
  );
};

export default OrgProjects;
