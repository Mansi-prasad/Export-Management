import mongoose from "mongoose";

const campaignSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    template: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "EmailTemplate",
      required: true,
    },

    leadIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Lead",
      },
    ],

    attachment: {
      filename: String,
      path: String,
      mimetype: String,
    },

    status: {
      type: String,
      enum: ["Draft", "Sending", "Sent", "Partially Sent", "Failed"],
      default: "Draft",
    },

    totalRecipients: {
      type: Number,
      default: 0,
    },

    sentCount: {
      type: Number,
      default: 0,
    },

    failedCount: {
      type: Number,
      default: 0,
    },

    completedAt: Date,
  },
  { timestamps: true },
);

const Campaign = mongoose.model("Campaign", campaignSchema);

export default Campaign;
