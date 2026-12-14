import mongoose from "mongoose";
import fs from "fs";
import Campaign from "../models/Campaign.js";
import EmailTemplate from "../models/EmailTemplate.js";
import EmailLog from "../models/EmailLog.js";
import Lead from "../models/Lead.js";
import { sendCampaignEmail } from "../services/emailService.js";

const escapeHtml = (value = "") =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );

const personalize = (content, lead) => {
  const values = {
    companyName: escapeHtml(lead.companyName || ""),
    contactName: escapeHtml(lead.contactName || "there"),
    country: escapeHtml(lead.country || ""),
  };

  return content.replace(
    /{{\s*(companyName|contactName|country)\s*}}/g,
    (_, key) => values[key],
  );
};

export const createCampaign = async (req, res) => {
  try {
    const { name, templateId } = req.body;

    let leadIds;
    try {
      leadIds = JSON.parse(req.body.leadIds || "[]");
    } catch {
      return res.status(400).json({
        success: false,
        message: "leadIds must be a valid JSON array.",
      });
    }

    if (!name?.trim() || !templateId || !Array.isArray(leadIds)) {
      return res.status(400).json({
        success: false,
        message: "Campaign name, template and lead IDs are required.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(templateId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid template ID.",
      });
    }

    if (
      leadIds.length === 0 ||
      leadIds.length > 50 ||
      !leadIds.every((id) => mongoose.Types.ObjectId.isValid(id))
    ) {
      return res.status(400).json({
        success: false,
        message: "Select between 1 and 50 valid lead IDs.",
      });
    }

    const template = await EmailTemplate.findById(templateId);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: "Email template not found.",
      });
    }

    const uniqueLeadIds = [...new Set(leadIds.map(String))];

    const campaign = await Campaign.create({
      name,
      template: templateId,
      leadIds: uniqueLeadIds,
      attachment: req.file
        ? {
            filename: req.file.originalname,
            path: req.file.path,
            mimetype: req.file.mimetype,
          }
        : undefined,
      status: "Draft",
    });

    return res.status(201).json({
      success: true,
      message: "Campaign created successfully.",
      data: campaign,
    });
  } catch (error) {
    console.error("Create campaign error:", error);

    if (req.file?.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create campaign.",
    });
  }
};

export const getCampaigns = async (req, res) => {
  try {
    const campaigns = await Campaign.find()
      .populate("template", "name subject")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: campaigns,
    });
  } catch (error) {
    console.error("Get campaigns error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch campaigns.",
    });
  }
};

export const sendCampaign = async (req, res) => {
  let campaign;

  try {
    campaign = await Campaign.findById(req.params.id).populate("template");

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found.",
      });
    }

    if (campaign.status !== "Draft") {
      return res.status(409).json({
        success: false,
        message: "Only draft campaigns can be sent.",
      });
    }

    if (!campaign.template) {
      return res.status(400).json({
        success: false,
        message: "Campaign template is missing.",
      });
    }

    const leads = await Lead.find({
      _id: { $in: campaign.leadIds },
      emailStatus: "Valid",
      email: { $exists: true, $ne: "" },
    });

    if (leads.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No selected leads have a Valid email status.",
      });
    }

    campaign.status = "Sending";
    campaign.totalRecipients = leads.length;
    campaign.sentCount = 0;
    campaign.failedCount = 0;
    await campaign.save();

    for (const lead of leads) {
      const subject = personalize(campaign.template.subject, lead);
      const html = personalize(campaign.template.body, lead);

      try {
        const result = await sendCampaignEmail({
          recipient: lead.email,
          subject,
          html,
          attachment: campaign.attachment,
        });

        await EmailLog.create({
          campaign: campaign._id,
          lead: lead._id,
          companyName: lead.companyName,
          recipient: lead.email,
          subject,
          status: "Sent",
          messageId: result.messageId,
          sentAt: new Date(),
        });

        campaign.sentCount += 1;
      } catch (emailError) {
        console.error(`Email failed for ${lead.email}:`, emailError.message);

        await EmailLog.create({
          campaign: campaign._id,
          lead: lead._id,
          companyName: lead.companyName,
          recipient: lead.email,
          subject,
          status: "Failed",
          error: emailError.message,
        });

        campaign.failedCount += 1;
      }

      await campaign.save();
    }

    campaign.status =
      campaign.failedCount === 0
        ? "Sent"
        : campaign.sentCount > 0
          ? "Partially Sent"
          : "Failed";

    campaign.completedAt = new Date();
    await campaign.save();

    return res.status(200).json({
      success: true,
      message: "Campaign sending process completed.",
      summary: {
        totalRecipients: campaign.totalRecipients,
        sent: campaign.sentCount,
        failed: campaign.failedCount,
        status: campaign.status,
      },
    });
  } catch (error) {
    console.error("Send campaign error:", error);

    if (campaign) {
      campaign.status = campaign.sentCount > 0 ? "Partially Sent" : "Failed";
      await campaign.save();
    }

    return res.status(500).json({
      success: false,
      message: "Campaign sending failed.",
      error: error.message,
    });
  }
};

export const getEmailHistory = async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);

    const filter = {};

    if (req.query.status === "Sent" || req.query.status === "Failed") {
      filter.status = req.query.status;
    }

    if (req.query.campaignId) {
      if (!mongoose.Types.ObjectId.isValid(req.query.campaignId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid campaign ID.",
        });
      }

      filter.campaign = req.query.campaignId;
    }

    const [logs, total] = await Promise.all([
      EmailLog.find(filter)
        .populate("campaign", "name")
        .populate("lead", "companyName contactName")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),

      EmailLog.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Email history error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch email history.",
    });
  }
};
