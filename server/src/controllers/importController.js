import csv from "csv-parser";
import { Readable } from "stream";
import Lead from "../models/Lead.js";

const allowedBuyerTypes = [
  "Importer",
  "Retailer",
  "Wholesaler",
  "Distributor",
  "Wellness Store",
  "Other",
];

const allowedSources = [
  "Google",
  "Google Maps",
  "LinkedIn",
  "ImportYeti",
  "Trade Show",
  "Manual",
  "Other",
];

const allowedEmailStatuses = ["Pending", "Valid", "Invalid"];

const normalizeValue = (value, allowedValues, fallback) => {
  const normalizedValue = (value || "").trim().toLowerCase();

  const match = allowedValues.find(
    (item) => item.toLowerCase() === normalizedValue,
  );

  return match || fallback;
};

export const importLeads = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a CSV file.",
      });
    }

    // Inspect the beginning of the uploaded CSV.
    const csvText = req.file.buffer.toString("utf8");


    // Define the expected CSV columns.
    const csvHeaders = [
      "companyName",
      "contactName",
      "email",
      "phone",
      "website",
      "country",
      "state",
      "city",
      "buyerType",
      "source",
      "emailStatus",
      "notes",
    ];

    // Parse CSV file.

    const parsedRows = await new Promise((resolve, reject) => {
      const results = [];

      const parser = csv({
        mapHeaders: ({ header, index }) => {

          const cleanedHeader = header.replace(/^\uFEFF/, "").trim();


          return cleanedHeader;
        },
      });

      parser.on("headers", (headers) => {
        console.log("\nDetected CSV headers:", headers);
      });

      parser
        .on("data", (row) => {
          console.log("Parsed CSV row:", row);
          results.push(row);
        })
        .on("end", () => {
          console.log("\nCSV parsing completed.");
          console.log("Total parsed rows:", results.length);
          resolve(results);
        })
        .on("error", (error) => {
          console.error("CSV parser error:", error);
          reject(error);
        });

      Readable.from([req.file.buffer]).pipe(parser);
    });

    if (parsedRows.length === 0) {
      return res.status(400).json({
        success: false,
        message: "The CSV file is empty or has no readable rows.",
      });
    }

    // Normalize CSV column names.
    const headerMap = {
      companyname: "companyName",
      contactname: "contactName",
      email: "email",
      phone: "phone",
      website: "website",
      country: "country",
      state: "state",
      city: "city",
      buyertype: "buyerType",
      source: "source",
      emailstatus: "emailStatus",
      notes: "notes",
    };

    const actualHeaders = Object.keys(parsedRows[0]);

    const normalizedHeaders = actualHeaders.map((header) => {
      const normalized = header
        .replace(/^\uFEFF/, "")
        .trim()
        .replace(/[\s_-]/g, "")
        .toLowerCase();

      return headerMap[normalized] || normalized;
    });

    // Check required CSV column.
    if (!normalizedHeaders.includes("companyName")) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid CSV format. Please include a companyName column. Download the correct CSV template.",
        receivedHeaders: actualHeaders,
      });
    }

    // Convert parsed rows into normalized objects.
    const rows = parsedRows.map((rawRow) => {
      const formattedRow = {};

      actualHeaders.forEach((header, index) => {
        const normalizedHeader = normalizedHeaders[index];

        formattedRow[normalizedHeader] = String(rawRow[header] ?? "").trim();
      });

      return formattedRow;
    });

    if (rows.length > 500) {
      return res.status(400).json({
        success: false,
        message: "Maximum 500 rows are allowed per import.",
      });
    }

    const imported = [];
    const skipped = [];
    const invalid = [];

    const seenEmails = new Set();
    const seenFallbackKeys = new Set();

    for (let index = 0; index < rows.length; index++) {
      const row = rows[index];
      const rowNumber = index + 2;

      const companyName = (row.companyName || "").trim();
      const email = (row.email || "").trim().toLowerCase();
      const country = (row.country || "").trim();

      // Company name validation.
      if (!companyName) {
        invalid.push({
          row: rowNumber,
          reason: "Company name is required.",
        });
        continue;
      }

      // Email format validation.
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        invalid.push({
          row: rowNumber,
          reason: "Invalid email format.",
        });
        continue;
      }

      const buyerType = normalizeValue(
        row.buyerType,
        allowedBuyerTypes,
        "Other",
      );

      const source = normalizeValue(row.source, allowedSources, "Other");

      const emailStatus = normalizeValue(
        row.emailStatus,
        allowedEmailStatuses,
        "Pending",
      );

      const fallbackKey = `${companyName.toLowerCase()}|${country.toLowerCase()}`;

      // Check duplicates within the uploaded CSV.
      if (email && seenEmails.has(email)) {
        skipped.push({
          row: rowNumber,
          reason: "Duplicate email in this CSV file.",
        });
        continue;
      }

      if (!email && seenFallbackKeys.has(fallbackKey)) {
        skipped.push({
          row: rowNumber,
          reason: "Duplicate company and country in this CSV file.",
        });
        continue;
      }

      // Check existing MongoDB records.
      const escapedCompanyName = companyName.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&",
      );

      const escapedCountry = country.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      const duplicate = email
        ? await Lead.findOne({ email })
        : await Lead.findOne({
            companyName: {
              $regex: `^${escapedCompanyName}$`,
              $options: "i",
            },
            country: {
              $regex: `^${escapedCountry}$`,
              $options: "i",
            },
          });

      if (duplicate) {
        skipped.push({
          row: rowNumber,
          reason: "Lead already exists in the database.",
        });
        continue;
      }

      if (email) {
        seenEmails.add(email);
      } else {
        seenFallbackKeys.add(fallbackKey);
      }

      imported.push({
        companyName,
        contactName: row.contactName || "",
        email,
        phone: row.phone || "",
        website: row.website || "",
        country,
        state: row.state || "",
        city: row.city || "",
        buyerType,
        source,
        emailStatus,
        notes: row.notes || "",
      });
    }

    // Save valid leads to MongoDB.
    let savedLeads = [];

    if (imported.length > 0) {
      savedLeads = await Lead.insertMany(imported, {
        ordered: false,
      });
    }

    return res.status(200).json({
      success: true,
      message: "CSV import completed.",
      summary: {
        totalRows: rows.length,
        imported: savedLeads.length,
        skipped: skipped.length,
        invalid: invalid.length,
      },
      skipped,
      invalid,
    });
  } catch (error) {
    console.error("CSV import error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to import CSV file.",
      error: error.message,
    });
  }
};
