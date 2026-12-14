import mongoose from "mongoose";
import Lead from "../models/Lead.js";
import { classifyBuyerWithAI } from "../services/geminiService.js";

// Classify one lead
export const classifySingleLead = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead ID.",
      });
    }

    const lead = await Lead.findById(id);

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found.",
      });
    }

    const classification = await classifyBuyerWithAI(lead);

    lead.aiClassification = classification;
    await lead.save();

    return res.status(200).json({
      success: true,
      message: "Lead classified successfully.",
      data: lead,
    });
  } catch (error) {
    console.error("Single lead classification error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to classify lead.",
      error: error.message,
    });
  }
};

// Classify unclassified leads in batches
export const classifyBulkLeads = async (req, res) => {
  try {
    const requestedLimit = Number(req.body?.limit) || 10;
    const limit = Math.min(Math.max(requestedLimit, 1), 25);

    const leads = await Lead.find({
      "aiClassification.classifiedAt": { $exists: false },
    }).limit(limit);

    if (leads.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No unclassified leads found.",
        summary: {
          totalProcessed: 0,
          classified: 0,
          failed: 0,
        },
        results: [],
      });
    }

    let classified = 0;
    let failed = 0;
    const results = [];

    // Process sequentially to avoid sending too many requests at once.
    for (const lead of leads) {
      try {
        const classification = await classifyBuyerWithAI(lead);

        lead.aiClassification = classification;
        await lead.save();

        classified++;

        results.push({
          leadId: lead._id,
          companyName: lead.companyName,
          success: true,
          classification,
        });
      } catch (error) {
        failed++;

        console.error(
          `Classification failed for ${lead.companyName}:`,
          error.message,
        );

        results.push({
          leadId: lead._id,
          companyName: lead.companyName,
          success: false,
          message: error.message,
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: "Bulk classification completed.",
      summary: {
        totalProcessed: leads.length,
        classified,
        failed,
      },
      results,
    });
  } catch (error) {
    console.error("Bulk classification error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to classify leads.",
      error: error.message,
    });
  }
};
