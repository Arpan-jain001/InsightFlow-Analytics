export const adminOnly = (req, res, next) => {
  if (req.user?.role !== "SUPER_ADMIN") {
    return res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` });
  }
  next();
};
