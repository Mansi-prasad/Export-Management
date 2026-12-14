import express from "express";
import { validatePendingEmails } from "../controllers/emailValidationController.js";

const router = express.Router();

router.post("/validate", validatePendingEmails);

export default router;
