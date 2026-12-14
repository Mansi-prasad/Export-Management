import mongoose from "mongoose";

const leadSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    companyName: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
    },

    contactName: {
      type: String,
      trim: true,
      default: "",
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },

    phone: {
      type: String,
      trim: true,
      default: "",
    },

    website: {
      type: String,
      trim: true,
      default: "",
    },

    country: {
      type: String,
      trim: true,
      default: "",
    },

    state: {
      type: String,
      trim: true,
      default: "",
    },

    city: {
      type: String,
      trim: true,
      default: "",
    },

    buyerType: {
      type: String,
      enum: [
        "Importer",
        "Retailer",
        "Wholesaler",
        "Distributor",
        "Wellness Store",
        "Other",
      ],
      default: "Other",
    },

    source: {
      type: String,
      enum: [
        "Google",
        "Google Maps",
        "LinkedIn",
        "ImportYeti",
        "Trade Show",
        "Manual",
        "Other",
      ],
      default: "Manual",
    },

    emailStatus: {
      type: String,
      enum: ["Pending", "Valid", "Invalid"],
      default: "Pending",
    },

    notes: {
      type: String,
      default: "",
    },
    aiClassification: {
      buyerType: {
        type: String,
        enum: [
          "Importer",
          "Retailer",
          "Wholesaler",
          "Distributor",
          "Wellness Store",
          "Other",
        ],
      },
      productInterest: {
        type: String,
        default: "",
      },
      priority: {
        type: String,
        enum: ["High", "Medium", "Low"],
      },
      confidence: {
        type: Number,
        min: 0,
        max: 100,
      },
      reasoning: {
        type: String,
        default: "",
      },
      classifiedAt: {
        type: Date,
      },
      model: {
        type: String,
        default: "",
      },
    },
  },
  { timestamps: true },
);

const Lead = mongoose.model("Lead", leadSchema);

export default Lead;
