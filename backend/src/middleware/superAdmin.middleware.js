export const superAdminOnly = (req, res, next) => {
  if (req.user?.role !== "SUPER_ADMIN") {
    // Same body as the global 404, so the existence of admin APIs is not revealed.
    return res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` });
  }
  next();
};
