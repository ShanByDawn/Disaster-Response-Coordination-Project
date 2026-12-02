function sendControllerError(res, error) {
  const isClientError = [
    "ValidationError",
    "CastError",
  ].includes(error.name) || error.code === 11000;
  const status = error.code === 11000 ? 409 : isClientError ? 400 : 500;
  if (status === 500) console.error(error);

  res.status(status).json({
    success: false,
    message: status === 500 ? "The request could not be completed." : error.message,
  });
}

module.exports = { sendControllerError };
