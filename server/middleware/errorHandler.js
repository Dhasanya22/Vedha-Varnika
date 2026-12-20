export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function createHttpError(status, message, code) {
  const err = new Error(message);
  err.status = status;
  err.expose = status < 500 || status === 502 || status === 503;
  if (code) err.code = code;
  return err;
}

export function notFoundHandler(req, res) {
  if (req.path.startsWith("/api/")) {
    res.status(404).json({
      code: "NOT_FOUND",
      message: `API endpoint ${req.method} ${req.originalUrl} was not found.`
    });
    return;
  }

  res.status(404).send("Page not found");
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err?.name === "ValidationError") {
    const firstMessage =
      Object.values(err.errors || {})[0]?.message || "Validation failed.";
    res.status(400).json({
      code: "VALIDATION_ERROR",
      message: firstMessage
    });
    return;
  }

  if (err?.code === 11000) {
    res.status(409).json({
      code: "DUPLICATE_RESOURCE",
      message: "An account with this email address already exists."
    });
    return;
  }

  if (err?.type === "entity.parse.failed") {
    res.status(400).json({
      code: "INVALID_JSON",
      message: "Request body contains invalid JSON."
    });
    return;
  }

  const status = err?.status && Number.isInteger(err.status) ? err.status : 500;
  const exposeMessage = Boolean(err?.expose) || status < 500;
  const message = exposeMessage ? err.message : "An unexpected server error occurred.";

  if (status >= 500 && !exposeMessage) {
    console.error("[server] Unhandled error:", err);
  }

  res.status(status).json({
    code: err?.code || (status >= 500 ? "INTERNAL_ERROR" : "REQUEST_ERROR"),
    message
  });
}
