// Expected API errors. Services throw these; the error handler sends the JSON.
class AppError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    if (details) this.details = details;
  }
}

const badRequest = (code, message, details) => new AppError(400, code, message, details);
const unauthorized = (message = 'Send the X-Demo-User header for a seeded account.') => new AppError(401, 'AUTH_REQUIRED', message);
const forbidden = (message = 'You are not allowed to do that.') => new AppError(403, 'FORBIDDEN', message);
const notFound = (code, message) => new AppError(404, code, message);
const conflict = (code, message) => new AppError(409, code, message);

module.exports = { AppError, badRequest, unauthorized, forbidden, notFound, conflict };
