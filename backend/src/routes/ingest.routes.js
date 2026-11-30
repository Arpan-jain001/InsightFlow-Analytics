import express from "express";
import Event from "../models/Event.js";
import Project from "../models/Project.js";
import { inferProjectCategory } from "../services/projectCategory.service.js";
import { createSession } from "../services/session.service.js";
import { extractRequestHosts, isAllowedHost } from "../utils/domainPolicy.js";
import { hashApiKey } from "../utils/generateApiKey.js";

const router = express.Router();
const rateMap = new Map();
const RATE_WINDOW_MS = 60 * 1000;
const RATE_LIMIT = Number(process.env.INGEST_RATE_LIMIT_PER_MINUTE || 100);

function derivePagePath(properties = {}) {
  const explicitPage = typeof properties.page === "string" ? properties.page.trim() : "";
  if (explicitPage) return explicitPage;

  const explicitPath = typeof properties.path === "string" ? properties.path.trim() : "";
  if (explicitPath) return explicitPath;

  const href = typeof properties.href === "string" ? properties.href.trim() : "";
  if (!href) return "";

  try {
    const parsed = new URL(href);
    return `${parsed.pathname}${parsed.search}${parsed.hash}` || "/";
  } catch {
    return "";
  }
}

const clean = (v, max = 120) => (typeof v === "string" ? v.trim().slice(0, max) : "");
/* Drop keys MongoDB treats specially ($op, dotted paths) from client-supplied properties. */
function sanitizeProps(obj) {
  const out = {};
  for (const [k, v] of Object.entries(obj || {})) {
    if (k.startsWith("$") || k.includes(".") || k === "__proto__") continue;
    out[k] = v;
  }
  return out;
}
/* Accept client timestamps only if plausible (prevents poisoned analytics and invalid dates). */
function safeTimestamp(ts) {
  if (!ts) return new Date();
  const d = new Date(ts), now = Date.now();
  if (Number.isNaN(d.getTime()) || d.getTime() > now + 5 * 60 * 1000 || d.getTime() < now - 7 * 24 * 3600 * 1000) return new Date();
  return d;
}

function checkRateLimit(apiKey) {
  const now = Date.now();
  const staleBefore = now - RATE_WINDOW_MS * 2;

  for (const [key, times] of rateMap.entries()) {
    const fresh = times.filter((time) => time >= staleBefore);
    if (fresh.length) rateMap.set(key, fresh);
    else rateMap.delete(key);
  }

  if (!rateMap.has(apiKey)) {
    rateMap.set(apiKey, []);
  }

  const timestamps = rateMap.get(apiKey).filter((time) => now - time < RATE_WINDOW_MS);
  if (timestamps.length >= RATE_LIMIT) return false;

  timestamps.push(now);
  rateMap.set(apiKey, timestamps);
  return true;
}

router.post("/event", async (req, res) => {
  try {
    const apiKey = req.headers["x-api-key"];

    if (!apiKey || typeof apiKey !== "string" || apiKey.length > 200) {
      return res.status(401).json({ success: false, message: "Missing API key" });
    }

    if (!checkRateLimit(apiKey)) {
      return res.status(429).json({ success: false, message: "Too many requests" });
    }

    const apiKeyHash = hashApiKey(apiKey);
    const project = await Project.findOne({ apiKeyHash, status: "ACTIVE" });

    if (!project) {
      return res.status(401).json({ success: false, message: "Invalid API key" });
    }

    const body = req.body || {};
    const { eventName, properties, ts } = body;
    const anonymousId = clean(body.anonymousId), userId = clean(body.userId), sessionId = clean(body.sessionId);

    if (!eventName || typeof eventName !== "string" || eventName.length > 50) {
      return res.status(400).json({ success: false, message: "Invalid eventName" });
    }

    if (!anonymousId && !userId) {
      return res.status(400).json({
        success: false,
        message: "anonymousId or userId is required",
      });
    }

    if (properties && (typeof properties !== "object" || Array.isArray(properties))) {
      return res.status(400).json({ success: false, message: "Invalid properties" });
    }

    const requestHosts = extractRequestHosts(req, properties || {});
    const isBrowserRequest = Boolean(req.headers.origin || req.headers.referer);

    if (
      isBrowserRequest &&
      Array.isArray(project.allowedDomains) &&
      project.allowedDomains.length > 0 &&
      !isAllowedHost(requestHosts, project.allowedDomains)
    ) {
      return res.status(403).json({
        success: false,
        message: "Origin domain is not allowed for this project",
      });
    }

    if (properties && Object.keys(properties).length > 20) {
      console.warn("Suspicious ingest payload:", properties);
    }

    const origin = req.headers.origin || "";
    const normalizedProperties = sanitizeProps(properties);
    const derivedPage = derivePagePath(normalizedProperties);

    if (derivedPage) {
      normalizedProperties.page = derivedPage;
    } else if (eventName === "page_view" && !normalizedProperties.page) {
      normalizedProperties.page = "/";
    }

    const event = await Event.create({
      projectId: project._id,
      eventName,
      sessionId: sessionId || "",
      anonymousId: anonymousId || "",
      userId: userId || "",
      properties: {
        ...normalizedProperties,
        origin,
      },
      ts: safeTimestamp(ts),
      ip: req.ip || "",
      ua: req.headers["user-agent"] || "",
    });

    if (!sessionId) {
      await createSession({
        userId: userId || anonymousId,
        ip: req.ip,
        userAgent: req.headers["user-agent"],
      });
    }

    const category = inferProjectCategory({
      project,
      events: [{ eventName, properties: event.properties }],
    });

    const projectUpdates = {
      categoryKey: category.key,
      categoryLabel: category.label,
      categoryConfidence: Math.max(project.categoryConfidence || 0, category.confidence || 0),
    };

    if (!project.sdkVerified) {
      projectUpdates.sdkVerified = true;
      projectUpdates.sdkVerifiedAt = new Date();
    }

    await Project.findByIdAndUpdate(project._id, projectUpdates);

    res.status(201).json({
      success: true,
      data: { id: event._id },
    });
  } catch (error) {
    console.error("Ingest error:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

export default router;
