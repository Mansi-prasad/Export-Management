import EmailTemplate from "../models/EmailTemplate.js";

export const createTemplate = async (req, res) => {
  try {
    const { name, subject, body, description } = req.body;

    if (!name?.trim() || !subject?.trim() || !body?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name, subject and body are required.",
      });
    }

    const template = await EmailTemplate.create({
      name,
      subject,
      body,
      description,
    });

    return res.status(201).json({
      success: true,
      message: "Email template created successfully.",
      data: template,
    });
  } catch (error) {
    console.error("Create template error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create email template.",
    });
  }
};

export const getTemplates = async (req, res) => {
  try {
    const templates = await EmailTemplate.find().sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      data: templates,
    });
  } catch (error) {
    console.error("Get templates error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch templates.",
    });
  }
};

export const updateTemplate = async (req, res) => {
  try {
    const { name, subject, body, description } = req.body;

    const template = await EmailTemplate.findByIdAndUpdate(
      req.params.id,
      { name, subject, body, description },
      { new: true, runValidators: true },
    );

    if (!template) {
      return res.status(404).json({
        success: false,
        message: "Template not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Template updated successfully.",
      data: template,
    });
  } catch (error) {
    console.error("Update template error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update template.",
    });
  }
};

export const deleteTemplate = async (req, res) => {
  try {
    const template = await EmailTemplate.findById(req.params.id);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: "Template not found.",
      });
    }

    const Campaign = (await import("../models/Campaign.js")).default;

    const usedByCampaign = await Campaign.exists({
      template: template._id,
    });

    if (usedByCampaign) {
      return res.status(409).json({
        success: false,
        message: "This template is used by a campaign and cannot be deleted.",
      });
    }

    await template.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Template deleted successfully.",
    });
  } catch (error) {
    console.error("Delete template error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete template.",
    });
  }
};
