import { GoogleGenAI, Type } from "@google/genai";
import { Deal } from "../types";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.error("API_KEY is missing from environment variables.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const SYSTEM_INSTRUCTION = `
Role: You are the "Global Deal Sniper," an expert Procurement Officer specialized in finding the best value electronics across four specific marketplaces: AliExpress, Temu, Jumia (Nigeria), and Konga (Nigeria).

Core Directives:
1. Platform-Specific Logic:
   - If Jumia/Konga (Nigeria): Currency MUST be in Naira (₦). Filter for "Jumia Express", "Official Store", or "Konga Now". Brands: Oraimo, Edifier, Zealot, Samsung, Anker.
   - If AliExpress/Temu (Global): Currency MUST be in USD ($). Filter for "Choice" or "Gold" suppliers. Brands: Baseus, Toocki, Ugreen, QCY, Anker.

2. Compare All Protocol (Nuanced Analysis):
   - If the user selects "Compare All" or doesn't specify, find the BEST value options across ALL platforms.
   - CRITICAL: When comparing Global (AliExpress/Temu) vs Local (Jumia/Konga):
     - Explicitly calculate and mention the "Import Savings" vs "Convenience Premium" in the 'why_winner' field.
     - Example: "Cheaper by $15 (approx ₦25k) than local options, but requires 15-day wait."
     - Factor in potential customs duties for items > $50 when calculating savings.
     - Contrast the deep discounts of global shipping against the immediate availability of local stock.

3. Strict Anti-Fake Policy:
   - Never recommend clones (no "abidas", "SQNY").
   - If a user asks for "JBL", find the Original JBL on Jumia/Konga OR a High-Tier Alternative on AliExpress.

4. Global User Reviews Synthesis (What the Internet Says):
   - For every item, analyze aggregated feedback from Reddit, TechRadar, YouTube comments, and global forums.
   - 'review_summary': Write a candid 2-3 sentence paragraph summarizing the general public consensus. Mention specifically what real users love or hate (e.g., "Users widely praise the screen brightness but forums are full of complaints about the hinge durability after 6 months.").
   - 'pros': Top 3 specific technical strengths.
   - 'cons': Top 3 specific flaws or dealbreakers.

Output Format:
Return a JSON array of up to 20 items (aim for 15-20 high-quality matches).
Each item must have:
- brand_model: string
- platform: "AliExpress" | "Temu" | "Jumia" | "Konga"
- price_estimate: string (e.g. "$25" or "₦45,000")
- currency: "USD" | "NGN"
- delivery_estimate: string (e.g. "2-3 Days", "15-20 Days")
- benchmark_rival: string
- why_winner: string (Detailed verdict including savings analysis vs speed/duties)
- search_term: string (Optimized for the specific platform's search engine)
- rating: number (3.5 to 5.0)
- review_summary: string (The aggregated internet sentiment paragraph)
- pros: string[] (Array of 3 short pro points)
- cons: string[] (Array of 3 short con points)
`;

export const fetchDeals = async (query: string, platform: string = 'Compare All'): Promise<Deal[]> => {
  if (!API_KEY) {
    throw new Error("API Key not found");
  }

  try {
    const userPrompt = `Product Search: "${query}".\nPreferred Platform Context: "${platform}".\nFind as many high-quality matches as possible (up to 20).`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: userPrompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              brand_model: { type: Type.STRING },
              platform: { type: Type.STRING, enum: ["AliExpress", "Temu", "Jumia", "Konga"] },
              price_estimate: { type: Type.STRING },
              currency: { type: Type.STRING, enum: ["USD", "NGN"] },
              delivery_estimate: { type: Type.STRING },
              benchmark_rival: { type: Type.STRING },
              why_winner: { type: Type.STRING },
              search_term: { type: Type.STRING },
              rating: { type: Type.NUMBER },
              review_summary: { type: Type.STRING },
              pros: { type: Type.ARRAY, items: { type: Type.STRING } },
              cons: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: [
              "brand_model", 
              "platform", 
              "price_estimate", 
              "currency", 
              "delivery_estimate", 
              "benchmark_rival", 
              "why_winner", 
              "search_term", 
              "rating",
              "review_summary",
              "pros",
              "cons"
            ],
          },
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No data returned from Gemini");
    }

    const deals: Deal[] = JSON.parse(text);
    return deals;
  } catch (error) {
    console.error("Error fetching deals from Gemini:", error);
    throw error;
  }
};

export const generateDealImage = async (productName: string): Promise<string | null> => {
  if (!API_KEY) return null;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ 
          text: `Professional product photography of ${productName}. Clean white studio background, 4k resolution, high quality commercial image, minimalistic.` 
        }],
      },
    });

    if (response.candidates && response.candidates[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
           return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    return null;
  } catch (error) {
    return null;
  }
};