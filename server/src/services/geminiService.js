import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

const allowedBuyerTypes = [
  "Importer",
  "Retailer",
  "Wholesaler",
  "Distributor",
  "Wellness Store",
  "Other",
];

const allowedPriorities = ["High", "Medium", "Low"];

export const classifyBuyerWithAI = async (lead) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing in the server environment.");
  }

  const prompt = `
You are an export buyer research assistant.

Analyze the following business lead for an Indian exporter selling
singing bowls, handicrafts, meditation products and wellness products.

BUSINESS INFORMATION:
Company: ${lead.companyName || "Not provided"}
Contact: ${lead.contactName || "Not provided"}
Website: ${lead.website || "Not provided"}
Country: ${lead.country || "Not provided"}
State: ${lead.state || "Not provided"}
City: ${lead.city || "Not provided"}
Existing buyer type: ${lead.buyerType || "Not provided"}
Notes: ${lead.notes || "Not provided"}

TASK:
1. Recommend exactly one buyer type.
2. Identify likely interest in the exporter's products.
3. Assign a priority:
   High = strong evidence of relevant buying or distribution potential.
   Medium = possible relevance, but limited evidence.
   Low = weak or no clear evidence.
4. Give an estimated confidence score from 0 to 100.
5. Explain the decision briefly using only the information provided.

Allowed buyer types:
${allowedBuyerTypes.join(", ")}

Return ONLY valid JSON in this exact structure:
{
  "buyerType": "Importer",
  "productInterest": "Singing bowls and meditation accessories",
  "priority": "High",
  "confidence": 85,
  "reasoning": "Brief explanation based on the supplied business information."
}

Do not invent company facts, website contents, purchasing history,
or verified product interests. If evidence is insufficient, use
"Other", lower confidence, and explain the uncertainty.
`;

  const response = await ai.interactions.create({
    model,
    input: prompt,
  });

  const output = response.output_text?.trim();

  if (!output) {
    throw new Error("Gemini returned an empty response.");
  }

  // Remove optional Markdown code fences.
  const cleanedOutput = output
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  let result;

  try {
    result = JSON.parse(cleanedOutput);
  } catch {
    throw new Error("Gemini returned an invalid JSON response.");
  }

  // Validate AI output before saving it.
  if (!allowedBuyerTypes.includes(result.buyerType)) {
    throw new Error("Gemini returned an unsupported buyer type.");
  }

  if (!allowedPriorities.includes(result.priority)) {
    throw new Error("Gemini returned an unsupported priority.");
  }

  if (
    typeof result.confidence !== "number" ||
    result.confidence < 0 ||
    result.confidence > 100
  ) {
    throw new Error("Gemini returned an invalid confidence score.");
  }

  if (
    typeof result.productInterest !== "string" ||
    typeof result.reasoning !== "string"
  ) {
    throw new Error("Gemini returned incomplete classification data.");
  }

  return {
    buyerType: result.buyerType,
    productInterest: result.productInterest,
    priority: result.priority,
    confidence: result.confidence,
    reasoning: result.reasoning,
    classifiedAt: new Date(),
    model,
  };
};
