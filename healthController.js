function healthCheck(req, res) {
  return res.status(200).json({
    success: true,
    message: "Disaster Response API is running",
  });
}

module.exports = { healthCheck };