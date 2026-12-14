import express from "express";

import {
  createTemplate,
  getTemplates,
  updateTemplate,
  deleteTemplate,
} from "../controllers/emailTemplateController.js";

const router = express.Router();

router.post("/", createTemplate);
router.get("/", getTemplates);
router.put("/:id", updateTemplate);
router.delete("/:id", deleteTemplate);

export default router;
