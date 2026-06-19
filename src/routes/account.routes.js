const express = require("express");
const accountController = require("../controllers/account.controller");
const authMiddleware = require("../middlewares/auth.middleware");

const router = express.Router();

/**
 * - POST /api/accounts/create
 * - Create a new account
 * - Protected Route
 * */
router.post(
  "/create",
  authMiddleware.authMiddleware,
  accountController.createAccountController,
);

/**
 * - GET /api/accounts/
 * - Get all accounts of the loggin-in user
 * - Protected Route
 */
router.get(
  "/",
  authMiddleware.authMiddleware,
  accountController.getUserAccountsController,
);

/**
 * - GET /api/account/balance/:accountId
 * - Get the Balance of the Account
 * - Protected Route
 */

router.get(
  "/balance/:accountId",
  authMiddleware.authMiddleware,
  accountController.getAccountBalanceController,
);
module.exports = router;
