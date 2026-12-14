import express from "express";

import {
  createCampaign,
  getCampaigns,
  sendCampaign,
  getEmailHistory,
} from "../controllers/campaignController.js";

import campaignUpload from "../middleware/campaignUploadMiddleware.js";

const router = express.Router();

router.get("/history", getEmailHistory);
router.post("/", campaignUpload.single("attachment"), createCampaign);
router.get("/", getCampaigns);
router.post("/:id/send", sendCampaign);

export default router;
