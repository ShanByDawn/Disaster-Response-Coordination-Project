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
    managerRequestStatus: user.managerRequestStatus,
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
  const requestedManagerAccess = body.role === "Manager";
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
      managerRequestStatus: requestedManagerAccess ? "Pending" : "Not Requested",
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

async function requestManagerAccess(req, res) {
  if (req.user.role !== "Resident") {
    return res.status(403).json({
      success: false,
      message: "Only Resident accounts can request Manager access.",
    });
  }

  if (req.user.managerRequestStatus === "Pending") {
    return res.status(409).json({
      success: false,
      message: "Your Manager access request is already pending.",
    });
  }

  try {
    const user = await User.findOneAndUpdate(
      {
        _id: req.user._id,
        role: "Resident",
        managerRequestStatus: { $in: ["Not Requested", "Rejected"] },
      },
      { managerRequestStatus: "Pending" },
      { new: true, runValidators: true },
    );

    if (!user) {
      return res.status(409).json({
        success: false,
        message: "This account cannot submit a Manager access request.",
      });
    }

    return res.json({ success: true, user: publicUser(user) });
  } catch (error) {
    return sendControllerError(res, error);
  }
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

async function getManagerRequests(req, res) {
  try {
    const requests = await User.find({
      role: "Resident",
      managerRequestStatus: "Pending",
    })
      .select("name email createdAt")
      .sort({ createdAt: 1 });

    return res.json({
      success: true,
      requests: requests.map(({ _id, name, email, createdAt }) => ({
        id: _id,
        name,
        email,
        createdAt,
      })),
    });
  } catch (error) {
    return sendControllerError(res, error);
  }
}

async function reviewManagerRequest(req, res) {
  const approved = req.body.action === "approve";
  if (!approved && req.body.action !== "reject") {
    return res.status(400).json({
      success: false,
      message: "Choose whether to approve or reject this request.",
    });
  }

  try {
    const user = await User.findOneAndUpdate(
      {
        _id: req.params.id,
        role: "Resident",
        managerRequestStatus: "Pending",
      },
      {
        role: approved ? "Manager" : "Resident",
        managerRequestStatus: approved ? "Approved" : "Rejected",
      },
      { new: true, runValidators: true },
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Pending Manager request not found.",
      });
    }

    return res.json({ success: true, user: publicUser(user) });
  } catch (error) {
    return sendControllerError(res, error);
  }
}

module.exports = {
  registerUser,
  loginUser,
  getCurrentUser,
  requestManagerAccess,
  getVolunteers,
  getManagerRequests,
  reviewManagerRequest,
};
