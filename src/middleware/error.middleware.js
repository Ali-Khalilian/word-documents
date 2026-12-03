export function notFoundHandler(_req, res) {
  res.status(404).json({ success: false, message: "Route not found." });
}

export function errorHandler(error, _req, res, _next) {
  if (res.headersSent) return res.destroy(error);

  const status = Number(error.statusCode || 500);
  res.status(status).json({
    success: false,
    message: status >= 500 ? "Document generation failed." : error.message,
    ...(process.env.NODE_ENV === "development" ? { error: error.message, stack: error.stack } : {}),
    ...(error.details ? { details: error.details } : {})
  });
}
