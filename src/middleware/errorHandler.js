/**
 * Central error handler: consistent JSON format and HTTP status.
 * No silent failures: log and respond with { error: message }.
 */

const { HTTP } = require('../utils/errors');

function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode ?? HTTP.INTERNAL_SERVER_ERROR;
  const message = err.message || 'Internal server error';
  if (statusCode >= 500) {
    console.error(err);
  }
  res.status(statusCode).json({ error: message });
}

module.exports = errorHandler;
