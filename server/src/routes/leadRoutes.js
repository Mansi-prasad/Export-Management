import express from "express";

import {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  deleteLead,
} from "../controllers/leadController.js";

import upload from "../middleware/uploadMiddleware.js";
import { importLeads } from "../controllers/importController.js";

const router = express.Router();
router.post("/import", upload.single("file"), importLeads);

router.post("/", createLead);
router.get("/", getLeads);
router.get("/:id", getLeadById);
router.put("/:id", updateLead);
router.delete("/:id", deleteLead);

export default router;
