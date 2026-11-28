import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Copy,
  Check,
  Download,
  Terminal,
  Zap,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Code2,
  FileText,
  Sparkles,
} from "lucide-react";
import {
  SDK_PLATFORMS,
  getSdkGuide,
  getSdkAiPrompt,
  getSdkSetupDocument,
  buildIngestEndpoint,
  getDownloadFilename,
} from "../../lib/sdkGuides";

const BASE_URL = import.meta.env.VITE_BACKEND_API_URL;

const escapeHtml = (value = "") =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const CopyBtn = ({ text, label = "Copy" }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = (event) => {
    event?.stopPropagation();
    const fallbackCopy = () => {
      const element = document.createElement("textarea");
      element.value = text;
      element.style.cssText = "position:fixed;top:-9999px;opacity:0";
      document.body.appendChild(element);
      element.select();
      document.execCommand("copy");
      document.body.removeChild(element);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    };

    try {
      navigator.clipboard
        .writeText(text)
        .then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2500);
        })
        .catch(fallbackCopy);
    } catch {
      fallbackCopy();
    }
  };

  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={handleCopy}
      className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1 transition-all"
      style={{
        color: copied ? "#f67963" : "#64647d",
        borderColor: copied ? "#f6796330" : "#ececf3",
        background: copied ? "#f6796315" : "transparent",
        fontFamily: "var(--font-sans)",
      }}
    >
      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
      <span className="text-[12px]">{copied ? "Copied!" : label}</span>
    </motion.button>
  );
};

const CodeBlock = ({ code, filename }) => (
  <div className="overflow-hidden rounded-xl border border-[#2b2850] bg-[#13112e]">
    <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.04] px-4 py-2.5">
      <div className="flex items-center gap-2.5">
        <div className="flex gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <div className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <div className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </div>
        <span className="text-[12.5px] font-semibold text-[#c9c7ee]" style={{ fontFamily: "var(--font-mono)" }}>
          {filename}
        </span>
      </div>
      <div className="[&_button]:!border-white/30 [&_button]:!text-[#e6e4ff] [&_button]:!bg-white/5 [&_button:hover]:!bg-white/15"><CopyBtn text={code} label="Copy Code" /></div>
    </div>
    <pre
      className="max-h-80 overflow-x-auto p-4 text-[12.5px] leading-relaxed"
      style={{ fontFamily: "var(--font-mono)", color: "#e6e4ff" }}
    >
      {code}
    </pre>
  </div>
);

const SdkSetupDrawer = ({ project, onClose, verifySdk }) => {
  const [activeTab, setActiveTab] = useState("html");
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState(null);
  const [pollCount, setPollCount] = useState(0);
  const pollRef = useRef(null);

  const guide = getSdkGuide({
    platform: activeTab,
    apiKey: "YOUR_API_KEY",
    projectId: project._id,
    endpoint: BASE_URL,
  });
  const aiPrompt = getSdkAiPrompt({
    platform: activeTab,
    apiKey: "YOUR_API_KEY",
    projectId: project._id,
    endpoint: BASE_URL,
  });
  const setupGuide = getSdkSetupDocument({
    platform: activeTab,
    apiKey: "YOUR_API_KEY",
    projectId: project._id,
    endpoint: BASE_URL,
    projectName: project.name,
  });

  const downloadCode = () => {
    const blob = new Blob([guide.code], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = getDownloadFilename(guide.filename);
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadPrompt = () => {
    const blob = new Blob([aiPrompt], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = getDownloadFilename(`insightflow-${activeTab}-ai-prompt.txt`);
    link.click();
    URL.revokeObjectURL(url);
  };

  const printGuide = () => {
    const win = window.open("", "_blank", "noopener,noreferrer,width=960,height=760");
    if (!win) return;

    win.document.write(`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>InsightFlow Setup Guide</title>
    <style>
      body {
        font-family: Arial, sans-serif;
        background: #ffffff;
        color: #111827;
        margin: 32px;
        line-height: 1.5;
      }
      h1 {
        font-size: 24px;
        margin-bottom: 8px;
      }
      pre {
        white-space: pre-wrap;
        word-break: break-word;
        background: #f8fafc;
        border: 1px solid #e5e7eb;
        border-radius: 12px;
        padding: 16px;
        font-size: 12px;
      }
    </style>
  </head>
  <body>
    <h1>InsightFlow Setup Guide</h1>
    <pre>${escapeHtml(setupGuide)}</pre>
  </body>
</html>`);
    win.document.close();
    win.focus();
    window.setTimeout(() => {
      win.print();
    }, 250);
  };

  const startVerify = async () => {
    setVerifying(true);
    setVerifyResult(null);
    setPollCount(0);

    const check = async (count) => {
      try {
        const response = await verifySdk(project._id);
        if (response?.verified) {
          setVerifyResult({
            success: true,
            msg: "SDK verified. InsightFlow is receiving events from your site/app.",
            event: response.event,
          });
          setVerifying(false);
          return;
        }

        if (count >= 12) {
          setVerifyResult({
            success: false,
            msg: "No events received yet. Paste the snippet, refresh the app, then try again.",
          });
          setVerifying(false);
          return;
        }

        setPollCount(count + 1);
        pollRef.current = setTimeout(() => check(count + 1), 5000);
      } catch {
        setVerifyResult({
          success: false,
          msg: "Verification request failed. Please try again in a few seconds.",
        });
        setVerifying(false);
      }
    };

    check(0);
  };

  const stopVerify = () => {
    if (pollRef.current) clearTimeout(pollRef.current);
    setVerifying(false);
  };

  return (
    <motion.div
      className="fixed inset-0 z-[9998] flex items-end justify-center sm:items-center sm:px-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-[#16132e]/45" onClick={onClose} />

      <motion.div
        className="relative flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-2xl sm:max-w-3xl sm:rounded-2xl"
        style={{
          background: "linear-gradient(160deg,#ffffff,#ffffff)",
          border: "1px solid #f6796322",
          boxShadow: "0 0 80px #f6796308, 0 -20px 60px #16132e26",
        }}
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 28, stiffness: 300 }}
      >
        <div className="h-[2px] flex-shrink-0" style={{ background: "linear-gradient(90deg,#f67963,#3b2fa8,#7b72d4)" }} />

        <div className="flex items-center justify-between border-b border-[#ececf3] px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#f67963] to-[#3b2fa8] text-sm font-extrabold text-white"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {project.name?.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-extrabold text-[#16132e]">{project.name}</p>
              <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                Ready-to-paste SDK integration guide
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl border border-[#ececf3] text-[#64647d] transition-colors hover:text-[#16132e]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="space-y-2 border-b border-[#ececf3] px-5 py-4">
            <p className="text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
              Project credentials
            </p>
            {[
              { label: "Project ID", value: project._id, color: "#7b72d4" },
              { label: "Endpoint", value: buildIngestEndpoint(BASE_URL), color: "#3b2fa8" },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex items-center gap-3 rounded-xl border border-[#ececf3] bg-[#f7f6fb] p-2.5">
                <div className="min-w-0 flex-1">
                  <p className="mb-0.5 text-[12px]" style={{ color, fontFamily: "var(--font-sans)" }}>
                    {label}
                  </p>
                  <code className="block truncate text-[12.5px] text-[#4b4b66]" style={{ fontFamily: "var(--font-sans)" }}>
                    {value}
                  </code>
                </div>
                <CopyBtn text={value} />
              </div>
            ))}
            <div className="flex items-center gap-2 rounded-xl border border-[#e8912d20] bg-[#e8912d08] p-2.5">
              <AlertTriangle className="h-3.5 w-3.5 flex-shrink-0 text-[#e8912d]" />
              <p className="text-[12.5px] text-[#e8912d]" style={{ fontFamily: "var(--font-sans)" }}>
                Replace YOUR_API_KEY in the snippet below with the raw key you copied when the project was created.
              </p>
            </div>
          </div>

          <div className="px-5 pt-4">
            <p className="mb-3 text-[12px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
              Choose your platform
            </p>
            <div className="mb-4 flex flex-wrap gap-2">
              {SDK_PLATFORMS.map((platform) => (
                <button
                  key={platform.id}
                  onClick={() => setActiveTab(platform.id)}
                  className="flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[12.5px] font-bold transition-all"
                  style={{
                    borderColor: activeTab === platform.id ? "#f6796350" : "#ececf3",
                    background: activeTab === platform.id ? "#f6796315" : "transparent",
                    color: activeTab === platform.id ? "#f67963" : "#64647d",
                    fontFamily: "var(--font-sans)",
                  }}
                >
                  <span className="rounded-full border border-current/20 px-1.5 py-0.5 text-[8px]">{platform.badge}</span>
                  {platform.label}
                </button>
              ))}
            </div>

            <div className="mb-3 rounded-xl border border-[#f6796320] bg-[#f6796308] p-3">
              <div className="flex items-start gap-2">
                <Terminal className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#e5604a]" />
                <div className="space-y-1">
                  <p className="text-[12px] font-bold text-[#e5604a]" style={{ fontFamily: "var(--font-sans)" }}>
                    {guide.paste}
                  </p>
                  <p className="text-[12.5px] text-[#4b4b66]" style={{ fontFamily: "var(--font-sans)" }}>
                    {guide.placement}
                  </p>
                  <p className="text-[12.5px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                    File: {guide.filename}
                  </p>
                </div>
              </div>
            </div>

            <div className="mb-3 grid gap-2 md:grid-cols-3">
              {guide.tips.map((tip) => (
                <div key={tip} className="rounded-xl border border-[#ececf3] bg-[#f7f6fb] p-3">
                  <p className="text-[12.5px] leading-relaxed text-[#4b4b66]" style={{ fontFamily: "var(--font-sans)" }}>
                    {tip}
                  </p>
                </div>
              ))}
            </div>

            <CodeBlock code={guide.code} filename={guide.filename} />

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={downloadCode}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#7b72d430] bg-[#7b72d410] py-3 text-[12px] font-bold text-[#7b72d4]"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              <Download className="h-3.5 w-3.5" /> Download {guide.filename.split(" ")[0]}
            </motion.button>

            <div className="mt-5 rounded-2xl border border-[#ececf3] bg-[#f7f6fb] p-4">
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <p className="text-[12px] text-[#7b72d4]" style={{ fontFamily: "var(--font-sans)" }}>
                    AI setup assist
                  </p>
                  <p className="text-[12px] text-[#4b4b66]" style={{ fontFamily: "var(--font-sans)" }}>
                    Share this prompt with ChatGPT, Claude, Cursor, Copilot, or any coding AI so it can place the SDK in the right files automatically.
                  </p>
                </div>
                <Sparkles className="h-4 w-4 flex-shrink-0 text-[#7b72d4]" />
              </div>

              <CodeBlock code={aiPrompt} filename={`insightflow-${activeTab}-ai-prompt.txt`} />

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={downloadPrompt}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#3b2fa830] bg-[#3b2fa810] py-3 text-[12px] font-bold text-[#3b2fa8]"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  <Download className="h-3.5 w-3.5" /> Download AI Prompt
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={printGuide}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#f6796330] bg-[#f6796310] py-3 text-[12px] font-bold text-[#e5604a]"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  <FileText className="h-3.5 w-3.5" /> Print PDF Guide
                </motion.button>
              </div>
            </div>
          </div>

          <div className="mt-2 border-t border-[#ececf3] px-5 py-5">
            <div className="mb-4 flex items-center gap-2">
              <Code2 className="h-4 w-4 text-[#3b2fa8]" />
              <p className="text-xs font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>
                Verify SDK
              </p>
            </div>
            <div className="mb-4 grid gap-2 md:grid-cols-3">
              {[
                "Paste the snippet into the file/location shown above.",
                "Open or refresh your site/app so page_view fires automatically.",
                "Click verify below and InsightFlow will listen for incoming events.",
              ].map((step, index) => (
                <div key={step} className="rounded-xl border border-[#ececf3] bg-[#f7f6fb] p-3">
                  <p className="mb-1 text-[12px] text-[#3b2fa8]" style={{ fontFamily: "var(--font-sans)" }}>
                    Step {index + 1}
                  </p>
                  <p className="text-[12.5px] leading-relaxed text-[#4b4b66]" style={{ fontFamily: "var(--font-sans)" }}>
                    {step}
                  </p>
                </div>
              ))}
            </div>

            {!verifyResult ? (
              <motion.button
                whileHover={{ scale: verifying ? 1 : 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={verifying ? stopVerify : startVerify}
                className="flex w-full items-center justify-center gap-3 rounded-2xl py-3.5 text-sm font-extrabold"
                style={{
                  background: verifying ? "#ececf3" : "linear-gradient(135deg,#f67963,#3b2fa8)",
                  color: verifying ? "#64647d" : "#f7f6fb",
                  fontFamily: "var(--font-display)",
                }}
              >
                {verifying ? (
                  <>
                    <motion.div
                      className="h-4 w-4 rounded-full border-2 border-[#64647d] border-t-[#f67963]"
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 0.9, ease: "linear" }}
                    />
                    Listening... ({pollCount * 5}s)
                  </>
                ) : (
                  <>
                    <Zap className="h-4 w-4" /> Verify installation
                  </>
                )}
              </motion.button>
            ) : null}

            <AnimatePresence>
              {verifyResult && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 rounded-2xl border p-4"
                  style={{
                    background: verifyResult.success ? "#f6796310" : "#e5484d10",
                    borderColor: verifyResult.success ? "#f6796330" : "#e5484d30",
                  }}
                >
                  <div className="mb-2 flex items-center gap-2">
                    {verifyResult.success ? (
                      <CheckCircle2 className="h-5 w-5 text-[#e5604a]" />
                    ) : (
                      <AlertTriangle className="h-5 w-5 text-[#e5484d]" />
                    )}
                    <p
                      className="text-sm font-extrabold"
                      style={{
                        color: verifyResult.success ? "#f67963" : "#e5484d",
                        fontFamily: "var(--font-display)",
                      }}
                    >
                      {verifyResult.success ? "Verified" : "Not verified yet"}
                    </p>
                  </div>
                  <p className="mb-3 text-[12px] text-[#4b4b66]" style={{ fontFamily: "var(--font-sans)" }}>
                    {verifyResult.msg}
                  </p>
                  {verifyResult.success && verifyResult.event ? (
                    <div className="rounded-xl border border-[#f6796320] bg-[#f7f6fb] p-2.5">
                      <p className="mb-0.5 text-[12.5px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                        Latest event
                      </p>
                      <p className="text-[12px] font-bold text-[#e5604a]" style={{ fontFamily: "var(--font-sans)" }}>
                        "{verifyResult.event.name}" at{" "}
                        {verifyResult.event.time ? new Date(verifyResult.event.time).toLocaleTimeString() : "just now"}
                      </p>
                    </div>
                  ) : (
                    <button
                      onClick={() => setVerifyResult(null)}
                      className="mt-2 flex items-center gap-1.5 text-[12.5px] text-[#64647d] transition-colors hover:text-[#3b2fa8]"
                      style={{ fontFamily: "var(--font-sans)" }}
                    >
                      <RefreshCw className="h-3.5 w-3.5" /> Try again
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default SdkSetupDrawer;
