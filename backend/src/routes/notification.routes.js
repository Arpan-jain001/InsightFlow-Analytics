import express from "express";
import mongoose from "mongoose";
import Notification from "../models/Notification.js";
import Membership from "../models/Membership.js";
import { protect } from "../middleware/auth.middleware.js";
import { clearInbox, getMyNotifications, markInboxRead } from "../services/notification.service.js";

const router = express.Router();

/* SECURITY helpers
   - never expose other people's user ids (readBy of a GLOBAL notification lists everyone who read it)
   - a notification may only be read/marked by someone who is allowed to see it */
const sameId = (a, b) => String(a) === String(b);
const publicShape = (n, uid) => {
  const o = typeof n.toObject === "function" ? n.toObject() : { ...n };
  return { ...o, readBy: (o.readBy || []).some((id) => sameId(id, uid)) ? [uid] : [] };
};
const isMember = (workspaceId, userId) => Membership.exists({ workspaceId, userId, status: "ACTIVE" });
const canSee = async (n, uid) => {
  if (n.type === "GLOBAL") return true;
  if (n.type === "USER") return sameId(n.targetUser, uid);
  if (n.type === "WORKSPACE") return Boolean(await isMember(n.targetWorkspace, uid));
  return false;
};

/**
 * GET /api/notifications?workspaceId=optional&limit=50
 * - Shows GLOBAL notifications
 * - Shows USER targeted notifications
 * - Shows WORKSPACE targeted notifications (if workspaceId passed)
 */
router.get("/", protect, async (req, res, next) => {
  try {
    let { workspaceId } = req.query;
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 200);

    // A workspaceId from the client is only honoured if the user really belongs to that workspace.
    if (workspaceId && (!mongoose.isValidObjectId(workspaceId) || !(await isMember(workspaceId, req.user._id)))) {
      workspaceId = undefined;
    }

    const list = await getMyNotifications({ userId: req.user._id, workspaceId, limit });
    res.json({ success: true, data: list.map((n) => publicShape(n, req.user._id)) });
  } catch (e) {
    next(e);
  }
});

router.patch("/read-all", protect, async (req, res, next) => {
  try {
    await markInboxRead(req.user._id);
    res.json({ success: true, message: "Inbox marked as read" });
  } catch (e) {
    next(e);
  }
});

router.delete("/", protect, async (req, res, next) => {
  try {
    await clearInbox(req.user._id);
    res.json({ success: true, message: "Inbox cleared" });
  } catch (e) {
    next(e);
  }
});

/**
 * PATCH /api/notifications/:id/read
 * Marks notification as read for current user
 */
router.patch("/:id/read", protect, async (req, res, next) => {
  try {
    const uid = req.user._id;

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: "Notification not found" });
    }

    const found = await Notification.findById(req.params.id);
    // Same 404 for "does not exist" and "not yours", so ids cannot be probed
    if (!found || !(await canSee(found, uid))) {
      return res.status(404).json({ success: false, message: "Notification not found" });
    }

    const updated = await Notification.findByIdAndUpdate(found._id, { $addToSet: { readBy: uid } }, { new: true });
    res.json({ success: true, message: "Marked read", data: publicShape(updated, uid) });
  } catch (e) {
    next(e);
  }
});

export default router;
