class ApiResponse {
  static success(res, { message = 'Success', data = null, pagination = null, statusCode = 200 } = {}) {
    const response = { success: true, message };
    if (data !== null) response.data = data;
    if (pagination) response.pagination = pagination;
    return res.status(statusCode).json(response);
  }

  static error(res, { message = 'Error', errors = [], statusCode = 500 } = {}) {
    return res.status(statusCode).json({
      success: false,
      message,
      errors: errors.length > 0 ? errors : undefined,
    });
  }
}

module.exports = ApiResponse;
