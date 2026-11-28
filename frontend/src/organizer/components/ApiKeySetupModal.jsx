import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Key,
  Eye,
  EyeOff,
  Copy,
  Check,
  Download,
  AlertTriangle,
  X,
  Zap,
  CheckCircle2,
  RefreshCw,
  Terminal,
} from "lucide-react";
import {
  SDK_PLATFORMS,
  getSdkGuide,
  getEnvTemplate,
  getSdkQuickStartSteps,
  buildIngestEndpoint,
  getDownloadFilename,
} from "../../lib/sdkGuides";

const BASE_URL = import.meta.env.VITE_BACKEND_API_URL;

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

const STEPS = [
  { n: 1, label: "Credentials" },
  { n: 2, label: "Install SDK" },
  { n: 3, label: "Verify" },
];

const ApiKeySetupModal = ({ apiKey, projectId, projectName, onClose, onVerified, verifySdk }) => {
  const [showKey, setShowKey] = useState(true);
  const [activeTab, setActiveTab] = useState("html");
  const [step, setStep] = useState(1);
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState(null);
  const [pollCount, setPollCount] = useState(0);
  const pollRef = useRef(null);

  const guide = getSdkGuide({
    platform: activeTab,
    apiKey,
    projectId,
    endpoint: BASE_URL,
  });

  const downloadFile = (content, filename) => {
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadEnv = () => {
    downloadFile(
      getEnvTemplate({ apiKey, projectId, endpoint: BASE_URL, projectName }),
      ".env.insightflow"
    );
  };

  const downloadCode = () => {
    downloadFile(guide.code, getDownloadFilename(guide.filename));
  };

  const startVerify = async () => {
    setVerifying(true);
    setVerifyResult(null);
    setPollCount(0);

    const check = async (count) => {
      try {
        const response = await verifySdk(projectId);
        if (response?.verified) {
          setVerifyResult({
            success: true,
            msg: "SDK verified. InsightFlow is now receiving events from your integration.",
            event: response.event,
          });
          setVerifying(false);
          onVerified?.();
          return;
        }

        if (count >= 12) {
          setVerifyResult({
            success: false,
            msg: "No events received yet. Paste the SDK, refresh the app, and try verification again.",
          });
          setVerifying(false);
          return;
        }

        setPollCount(count + 1);
        pollRef.current = setTimeout(() => check(count + 1), 5000);
      } catch {
        setVerifyResult({
          success: false,
          msg: "Verification failed. Please try again after refreshing your site/app.",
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

  const quickSteps = getSdkQuickStartSteps();

  return (
    <motion.div
      className="fixed inset-0 z-[9999] flex items-center justify-center px-3 py-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-[#16132e]/45" />

      <motion.div
        className="relative flex max-h-[95vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl"
        style={{
          background: "linear-gradient(160deg,#ffffff 0%,#ffffff 100%)",
          border: "1px solid #e8912d33",
          boxShadow: "0 0 100px #e8912d06, 0 24px 80px #16132e2b",
        }}
        initial={{ scale: 0.92, y: 20 }}
        animate={{ scale: 1, y: 0 }}
      >
        <div className="h-[3px] w-full flex-shrink-0" style={{ background: "linear-gradient(90deg,#e8912d,#e5484d,#7b72d4,#3b2fa8,#f67963)" }} />

        <div className="flex items-center justify-between border-b border-[#ececf3] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#e8912d30] bg-[#e8912d15]">
              <Key className="h-4.5 w-4.5 text-[#e8912d]" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[#16132e]" style={{ fontFamily: "var(--font-display)" }}>
                SDK setup - {projectName}
              </h3>
              <div className="mt-0.5 flex items-center gap-1">
                <AlertTriangle className="h-3 w-3 text-[#e5484d]" />
                <p className="text-[12px] text-[#e5484d]" style={{ fontFamily: "var(--font-sans)" }}>
                  Save this API key now. It will not be shown again.
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#ececf3] text-[#64647d] transition-colors hover:text-[#16132e]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-0 border-b border-[#ececf3] px-6 py-3">
          {STEPS.map((item, index) => (
            <div key={item.n} className="flex items-center">
              <button
                onClick={() => setStep(item.n)}
                className="flex items-center gap-2 rounded-xl px-3 py-1.5 transition-all"
                style={{ background: step === item.n ? "#3b2fa815" : "transparent" }}
              >
                <span
                  className="flex h-5 w-5 items-center justify-center rounded-full text-[12.5px] font-extrabold"
                  style={{
                    background: step === item.n ? "#3b2fa8" : step > item.n ? "#f67963" : "#ececf3",
                    color: step >= item.n ? "#f7f6fb" : "#64647d",
                    fontFamily: "var(--font-display)",
                  }}
                >
                  {step > item.n ? "OK" : item.n}
                </span>
                <span
                  className="hidden text-[12.5px] font-bold sm:block"
                  style={{
                    color: step === item.n ? "#3b2fa8" : step > item.n ? "#f67963" : "#64647d",
                    fontFamily: "var(--font-sans)",
                  }}
                >
                  {item.label}
                </span>
              </button>
              {index < STEPS.length - 1 ? <div className="mx-1 h-px w-8 bg-[#ececf3]" /> : null}
            </div>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {step === 1 ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[#e8912d22] bg-[#f7f6fb] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-[12.5px] font-bold text-[#e8912d]" style={{ fontFamily: "var(--font-sans)" }}>
                    API key
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setShowKey((value) => !value)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#ececf3] text-[#64647d] transition-colors hover:text-[#4b4b66]"
                    >
                      {showKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                    <CopyBtn text={apiKey} label="Copy Key" />
                  </div>
                </div>
                <code
                  className="block break-all rounded-xl border border-[#ececf3] bg-[#ffffff] px-3 py-2 text-[12px] leading-relaxed"
                  style={{ color: showKey ? "#f67963" : "#dcdcea", fontFamily: "var(--font-sans)" }}
                >
                  {showKey ? apiKey : "•".repeat(Math.min(apiKey.length, 48))}
                </code>
              </div>

              {[
                { label: "Project ID", value: projectId, color: "#7b72d4" },
                { label: "Ingest endpoint", value: buildIngestEndpoint(BASE_URL), color: "#3b2fa8" },
              ].map(({ label, value, color }) => (
                <div key={label} className="flex items-center gap-3 rounded-xl border border-[#ececf3] bg-[#f7f6fb] p-3">
                  <div className="min-w-0 flex-1">
                    <p className="mb-1 text-[12px]" style={{ color, fontFamily: "var(--font-sans)" }}>
                      {label}
                    </p>
                    <code className="block truncate text-[12px] text-[#4b4b66]" style={{ fontFamily: "var(--font-sans)" }}>
                      {value}
                    </code>
                  </div>
                  <CopyBtn text={value} />
                </div>
              ))}

              <div className="grid gap-4 md:grid-cols-3">
                {quickSteps.map((item, index) => (
                  <div key={item.id} className="rounded-xl border border-[#ececf3] bg-[#f7f6fb] p-4">
                    <p className="mb-2 text-3xl font-extrabold text-[#8d8da6]" style={{ fontFamily: "var(--font-display)" }}>
                      0{index + 1}
                    </p>
                    <p className="mb-1 text-xs font-bold text-[#16132e]">{item.title}</p>
                    <p className="text-[12.5px] leading-relaxed text-[#4b4b66]" style={{ fontFamily: "var(--font-sans)" }}>
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={downloadEnv}
                  className="flex items-center justify-center gap-2 rounded-xl border border-[#f6796330] bg-[#f6796310] py-3 text-[12px] font-bold text-[#e5604a]"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  <Download className="h-3.5 w-3.5" /> Download .env
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={downloadCode}
                  className="flex items-center justify-center gap-2 rounded-xl border border-[#3b2fa830] bg-[#3b2fa810] py-3 text-[12px] font-bold text-[#3b2fa8]"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  <Download className="h-3.5 w-3.5" /> Download SDK
                </motion.button>
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {SDK_PLATFORMS.map((platform) => (
                  <button
                    key={platform.id}
                    onClick={() => setActiveTab(platform.id)}
                    className="flex items-center gap-1.5 rounded-xl border px-3 py-2 text-[12.5px] font-bold transition-all"
                    style={{
                      borderColor: activeTab === platform.id ? "#3b2fa850" : "#ececf3",
                      background: activeTab === platform.id ? "#3b2fa815" : "transparent",
                      color: activeTab === platform.id ? "#3b2fa8" : "#64647d",
                      fontFamily: "var(--font-sans)",
                    }}
                  >
                    <span className="rounded-full border border-current/20 px-1.5 py-0.5 text-[8px]">{platform.badge}</span>
                    {platform.label}
                  </button>
                ))}
              </div>

              <div className="rounded-xl border border-[#f6796320] bg-[#f6796308] p-3">
                <div className="flex items-start gap-3">
                  <Terminal className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#e5604a]" />
                  <div>
                    <p className="text-[12px] font-bold text-[#e5604a]" style={{ fontFamily: "var(--font-sans)" }}>
                      {guide.paste}
                    </p>
                    <p className="mt-1 text-[12.5px] text-[#4b4b66]" style={{ fontFamily: "var(--font-sans)" }}>
                      {guide.placement}
                    </p>
                    <p className="mt-1 text-[12.5px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                      File: {guide.filename}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid gap-2 md:grid-cols-3">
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
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#7b72d430] bg-[#7b72d410] py-3 text-[12px] font-bold text-[#7b72d4]"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                <Download className="h-3.5 w-3.5" /> Download {guide.filename.split(" ")[0]}
              </motion.button>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[#ececf3] bg-[#f7f6fb] p-4">
                <p className="mb-3 text-[12.5px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                  Verification checklist
                </p>
                {[
                  "Paste the SDK code into the correct file shown in step 2.",
                  "Open the target website/app and refresh once so page_view is sent.",
                  "If login exists, optionally call identify after login success.",
                  "Click verify below and wait for InsightFlow to detect the first event.",
                ].map((item, index) => (
                  <div key={item} className="mb-2.5 flex items-start gap-3 last:mb-0">
                    <span
                      className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full text-[12px] font-extrabold text-white"
                      style={{
                        background: ["#e8912d", "#3b2fa8", "#7b72d4", "#f67963"][index],
                        fontFamily: "var(--font-display)",
                      }}
                    >
                      {index + 1}
                    </span>
                    <p className="text-[12px] leading-relaxed text-[#4b4b66]" style={{ fontFamily: "var(--font-sans)" }}>
                      {item}
                    </p>
                  </div>
                ))}
              </div>

              {!verifyResult ? (
                <motion.button
                  whileHover={{ scale: verifying ? 1 : 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={verifying ? stopVerify : startVerify}
                  className="flex w-full items-center justify-center gap-3 rounded-2xl py-4 text-sm font-extrabold transition-all"
                  style={{
                    background: verifying ? "#ececf3" : "linear-gradient(135deg,#3b2fa8,#f67963)",
                    color: verifying ? "#64647d" : "#f7f6fb",
                    fontFamily: "var(--font-display)",
                  }}
                >
                  {verifying ? (
                    <>
                      <motion.div
                        className="h-5 w-5 rounded-full border-2 border-[#64647d] border-t-[#3b2fa8]"
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 0.9, ease: "linear" }}
                      />
                      Listening for events... ({pollCount * 5}s)
                    </>
                  ) : (
                    <>
                      <Zap className="h-5 w-5" /> Verify SDK installation
                    </>
                  )}
                </motion.button>
              ) : null}

              <AnimatePresence>
                {verifyResult ? (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl border p-5"
                    style={{
                      background: verifyResult.success ? "#f6796310" : "#e5484d10",
                      borderColor: verifyResult.success ? "#f6796330" : "#e5484d30",
                    }}
                  >
                    <div className="mb-2 flex items-center gap-3">
                      {verifyResult.success ? (
                        <CheckCircle2 className="h-6 w-6 text-[#e5604a]" />
                      ) : (
                        <AlertTriangle className="h-6 w-6 text-[#e5484d]" />
                      )}
                      <p
                        className="text-sm font-extrabold"
                        style={{
                          color: verifyResult.success ? "#f67963" : "#e5484d",
                          fontFamily: "var(--font-display)",
                        }}
                      >
                        {verifyResult.success ? "Verified" : "Not yet"}
                      </p>
                    </div>
                    <p className="mb-3 text-[12px] text-[#4b4b66]" style={{ fontFamily: "var(--font-sans)" }}>
                      {verifyResult.msg}
                    </p>
                    {verifyResult.success && verifyResult.event ? (
                      <div className="rounded-xl border border-[#f6796320] bg-[#f7f6fb] p-2.5">
                        <p className="mb-1 text-[12.5px] text-[#64647d]" style={{ fontFamily: "var(--font-sans)" }}>
                          Latest event received
                        </p>
                        <p className="text-[12px] font-bold text-[#e5604a]" style={{ fontFamily: "var(--font-sans)" }}>
                          "{verifyResult.event.name}" at{" "}
                          {verifyResult.event.time ? new Date(verifyResult.event.time).toLocaleTimeString() : "just now"}
                        </p>
                      </div>
                    ) : (
                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setVerifyResult(null)}
                        className="flex items-center gap-2 text-[12.5px] text-[#64647d] transition-colors hover:text-[#3b2fa8]"
                        style={{ fontFamily: "var(--font-sans)" }}
                      >
                        <RefreshCw className="h-3.5 w-3.5" /> Try again
                      </motion.button>
                    )}
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[#ececf3] px-6 py-4">
          <button
            onClick={() => (step > 1 ? setStep((value) => value - 1) : null)}
            disabled={step === 1}
            className="rounded-xl border border-[#ececf3] px-4 py-2.5 text-xs text-[#64647d] transition-colors hover:text-[#4b4b66] disabled:opacity-30"
            style={{ fontFamily: "var(--font-sans)" }}
          >
            Back
          </button>

          <div className="flex items-center gap-1.5">
            {[1, 2, 3].map((value) => (
              <div
                key={value}
                className="h-2 w-2 rounded-full transition-all"
                style={{ background: step === value ? "#3b2fa8" : step > value ? "#f67963" : "#ececf3" }}
              />
            ))}
          </div>

          {step < 3 ? (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setStep((value) => value + 1)}
              className="rounded-xl bg-[#f67963] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#e5604a]"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              Next
            </motion.button>
          ) : (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={onClose}
              className="rounded-xl px-5 py-2.5 text-xs font-bold text-white"
              style={{ background: verifyResult?.success ? "#f67963" : "#64647d", fontFamily: "var(--font-sans)" }}
            >
              {verifyResult?.success ? "Open analytics" : "Close"}
            </motion.button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ApiKeySetupModal;
