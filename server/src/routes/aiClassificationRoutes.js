import express from "express";

import {
  classifySingleLead,
  classifyBulkLeads,
} from "../controllers/aiClassificationController.js";

const router = express.Router();

router.post("/bulk", classifyBulkLeads);
router.post("/:id", classifySingleLead);

export default router;
