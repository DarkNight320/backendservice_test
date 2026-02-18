/**
 * Consistent error format and HTTP status mapping.
 * All API errors use { error: string, code?: string } and proper status codes.
 */

const HTTP = {
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
};

function apiError(message, statusCode = 400, code = null) {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  return err;
}

module.exports = { HTTP, apiError };
