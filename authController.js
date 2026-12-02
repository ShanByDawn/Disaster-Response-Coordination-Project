const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../../models/User");
const { sendControllerError } = require("../utils/http");

// Checks for the basic name@domain.com email format.
const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

function createToken(user) {
  // The token carries the identity and role used by authorization checks.
  return jwt.sign(
    { userId: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );
}

// Keep password data out of API responses.
function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

function sendAuthResponse(res, user, status = 200) {
  return res.status(status).json({
    success: true,
    token: createToken(user),
    user: publicUser(user),
  });
}

function sendAuthUnavailable(res) {
  return res.status(500).json({
    success: false,
    message: "Sign-in is not configured on the server.",
  });
}

function normalizeEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

async function registerUser(req, res) {
  const body = req.body || {};
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = normalizeEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";
  // Only allow public registration as a Resident or Volunteer.
  const role = body.role === "Volunteer" ? "Volunteer" : "Resident";

  if (!process.env.JWT_SECRET) {
    return sendAuthUnavailable(res);
  }

  if (name.length < 2 || !EMAIL_PATTERN.test(email) || password.length < 8) {
    return res.status(400).json({
      success: false,
      message: "Enter a name, valid email, and password with at least 8 characters.",
    });
  }

  try {
    const user = await User.create({
      name,
      email,
      // Store a hash instead of the submitted password.
      password: await bcrypt.hash(password, 12),
      role,
    });

    return sendAuthResponse(res, user, 201);
  } catch (error) {
    return sendControllerError(res, error);
  }
}

async function loginUser(req, res) {
  const body = req.body || {};
  const email = normalizeEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";

  if (!process.env.JWT_SECRET) {
    return sendAuthUnavailable(res);
  }

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Enter your email and password.",
    });
  }

  try {
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        success: false,
        message: "Email or password is incorrect.",
      });
    }

    return sendAuthResponse(res, user);
  } catch (error) {
    return sendControllerError(res, error);
  }
}

async function getCurrentUser(req, res) {
  return res.json({
    success: true,
    user: publicUser(req.user),
  });
}

async function getVolunteers(req, res) {
  try {
    const volunteers = await User.find({ role: "Volunteer" })
      .select("name email")
      .sort({ name: 1 });
    return res.json({
      success: true,
      volunteers: volunteers.map(({ _id, name, email }) => ({
        id: _id,
        name,
        email,
      })),
    });
  } catch (error) {
    return sendControllerError(res, error);
  }
}

module.exports = {
  registerUser,
  loginUser,
  getCurrentUser,
  getVolunteers,
};
