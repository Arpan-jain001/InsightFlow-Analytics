import express from "express";
import Notification from "../models/Notification.js";
import { protect } from "../middleware/auth.middleware.js";
import { clearInbox, getMyNotifications, markInboxRead } from "../services/notification.service.js";

const router = express.Router();

/**
 * GET /api/notifications?workspaceId=optional&limit=50
 * - Shows GLOBAL notifications
 * - Shows USER targeted notifications
 * - Shows WORKSPACE targeted notifications (if workspaceId passed)
 */
router.get("/", protect, async (req, res, next) => {
  try {
    const { workspaceId } = req.query;
    const limit = Math.min(parseInt(req.query.limit || "50", 10), 200);
    const list = await getMyNotifications({ userId: req.user._id, workspaceId, limit });

    res.json({ success: true, data: list });
  } catch (e) {
    next(e);
  }
});

router.patch("/read-all", protect, async (req, res) => {
  await markInboxRead(req.user._id);
  res.json({ success: true, message: "Inbox marked as read" });
});

router.delete("/", protect, async (req, res) => {
  await clearInbox(req.user._id);
  res.json({ success: true, message: "Inbox cleared" });
});

/**
 * PATCH /api/notifications/:id/read
 * Marks notification as read for current user
 */
router.patch("/:id/read", protect, async (req, res, next) => {
  try {
    const uid = req.user._id;

    const updated = await Notification.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { readBy: uid } }, // ✅ prevents duplicates
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: "Notification not found" });
    }

    res.json({ success: true, message: "Marked read", data: updated });
  } catch (e) {
    next(e);
  }
});

export default router;
