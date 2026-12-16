// Last stop for every error. Never log request data, SQL values or headers.
const { constraintOf } = require('../errors/db-errors');
const constraintMap = require('../errors/constraint-map');

const genericConflict = {
  status: 409,
  code: 'CONFLICT',
  message: 'That change conflicts with data that already exists.',
};

function errorHandler(err, req, res, next) {
  const constraint = constraintOf(err);
  if (constraint) {
    const mapped = constraintMap[constraint] || genericConflict;
    return res.status(mapped.status).json({ error: { code: mapped.code, message: mapped.message } });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { code: 'INVALID_JSON', message: 'The request body is not valid JSON.' } });
  }

  const status = err.status || 500;
  if (status < 500) {
    const body = { code: err.code || 'BAD_REQUEST', message: err.message };
    if (err.details) body.details = err.details;
    return res.status(status).json({ error: body });
  }

  // Avoid printing SQL, request payloads, tokens or database connection details.
  console.error('Unhandled server error (500).');
  return res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'Something went wrong on the server.' },
  });
}

module.exports = errorHandler;
