import Lead from "../models/Lead.js";

const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate all leads with Pending email status
export const validatePendingEmails = async (req, res) => {
  try {
    const leads = await Lead.find({
      emailStatus: "Pending",
    });

    let valid = 0;
    let invalid = 0;
    let skipped = 0;

    const operations = [];

    for (const lead of leads) {
      const email = (lead.email || "").trim().toLowerCase();

      // Skip leads without an email address
      if (!email) {
        skipped++;
        continue;
      }

      const emailStatus = isValidEmail(email) ? "Valid" : "Invalid";

      if (emailStatus === "Valid") {
        valid++;
      } else {
        invalid++;
      }

      operations.push({
        updateOne: {
          filter: { _id: lead._id },
          update: {
            $set: {
              email,
              emailStatus,
            },
          },
        },
      });
    }

    if (operations.length > 0) {
      await Lead.bulkWrite(operations);
    }

    return res.status(200).json({
      success: true,
      message: "Email validation completed.",
      summary: {
        totalChecked: valid + invalid,
        valid,
        invalid,
        skipped,
      },
    });
  } catch (error) {
    console.error("Email validation error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to validate emails.",
      error: error.message,
    });
  }
};
