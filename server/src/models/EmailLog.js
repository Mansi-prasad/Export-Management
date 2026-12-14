import mongoose from "mongoose";

const emailLogSchema = new mongoose.Schema(
  {
    campaign: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Campaign",
      required: true,
    },

    lead: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lead",
    },

    companyName: String,

    recipient: {
      type: String,
      required: true,
    },

    subject: String,

    status: {
      type: String,
      enum: ["Sent", "Failed"],
      required: true,
    },

    messageId: String,

    error: String,

    sentAt: Date,
  },
  { timestamps: true },
);

const EmailLog = mongoose.model("EmailLog", emailLogSchema);

export default EmailLog;
