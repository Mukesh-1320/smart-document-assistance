import { Router } from "express";
import {
  getCurrentUser,
  getProfile,
  googleLogin,
  login,
  logout,
  register,
} from "../controllers/auth.controller";
import { protect } from "../middleware/auth.middleware";

const router = Router();

router.post("/register", register);
router.post("/login", login);
// Google Authentication
router.post("/google", googleLogin);
router.post("/logout", logout); // no `protect`, so an expired session can still log out
router.get("/profile", protect, getProfile);
router.get("/me", protect, getCurrentUser);

export default router;