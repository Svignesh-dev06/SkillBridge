function sendSuccess(res, {message, data, statusCode = 200, pagination}) {
  const response = {success: true, message, data}
  if (pagination) response.pagination = pagination
  return res.status(statusCode).json(response)
}

module.exports = {sendSuccess}
