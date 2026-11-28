import Notification from "../models/Notification.js";

export const sendNotification = async ({ title, message, type, targetUser, targetWorkspace }) => {
  return Notification.create({ title, message, type, targetUser, targetWorkspace });
};

const inboxFilter = (userId, workspaceId) => {
  const audience = [{ type: "GLOBAL" }, { type: "USER", targetUser: userId }];
  if (workspaceId) {
    audience.push({ type: "WORKSPACE", targetWorkspace: workspaceId });
  }
  return { $or: audience, dismissedBy: { $ne: userId } };
};

export const getMyNotifications = ({ userId, workspaceId, limit }) => {
  const query = Notification.find(inboxFilter(userId, workspaceId)).sort({ createdAt: -1 });
  return limit === undefined ? query : query.limit(limit);
};

export const markInboxRead = (userId) =>
  Notification.updateMany(
    { ...inboxFilter(userId), readBy: { $ne: userId } },
    { $addToSet: { readBy: userId } }
  );

export const clearInbox = (userId) =>
  Notification.updateMany(inboxFilter(userId), { $addToSet: { dismissedBy: userId } });

export const markRead = async ({ userId, notificationId }) => {
  const n = await Notification.findById(notificationId);
  if (!n) throw Object.assign(new Error("Notification not found"), { statusCode: 404 });

  if (!n.readBy?.includes(userId)) {
    n.readBy.push(userId);
    await n.save();
  }
  return true;
};
