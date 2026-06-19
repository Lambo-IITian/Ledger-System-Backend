require("dotenv").config();

const jwt = require("jsonwebtoken");
const userModel = require("../models/user.model");
const tokenBlackListModel = require("../models/blacklist.model");

async function authMiddleware(req, res, next) {
  const token = req.cookies.token || req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "Unautorized access , token is missing ",
    });
  }

  const isBlackListed = await tokenBlackListModel.findOne({ token });

  if (!isBlackListed) {
    return res.status(401).json({
      message: "Unauthorized access, token is invalid",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await userModel.findById(decoded.userId).select("+systemUser");

    if (user.systemUser) {
      return res.status(403).json({
        message: "Forbidden access , you are a system user ",
      });
    }
    req.user = user;

    return next();
  } catch (err) {
    console.log(err);
    return res.status(403).json({
      message: "Token is invalid ",
    });
  }
}

async function authSystemUserMiddleware(req, res, next) {
  const token = req.cookies.token || req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "Unautorized access , token is missing ",
    });
  }

  const isBlackListed = await tokenBlackListModel.findOne({ token });

  if (!isBlackListed) {
    return res.status(401).json({
      message: "Unauthorized access, token is invalid",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await userModel.findById(decoded.userId).select("+systemUser");

    if (!user.systemUser) {
      return res.status(403).json({
        message: "Forbidden access , not a system user ",
      });
    }

    req.user = user;

    return next();
  } catch (err) {
    console.log(err);
    return res.status(403).json({
      message: "Token is invalid ",
    });
  }
}

module.exports = { authMiddleware, authSystemUserMiddleware };
