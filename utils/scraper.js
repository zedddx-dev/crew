import axios from "axios";
import * as cheerio from "cheerio";

export const getWebsiteContent = async (url) => {
  try {
    const response = await axios.get(url, {
      timeout: 5000,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
      },
    });

    const $ = cheerio.load(response.data);

    $("script, style, nav, footer, header, noscript").remove();

    const cleanedText = $("article, main, body")
      .text()
      .trim()
      .replace(/\s+/g, " ");

    if (!cleanedText) {
      throw new Error("Could not extract meaningful text from this URL.");
    }

    return cleanedText.substring(0, 5000);
  } catch (error) {
    if (error.code === "ECONNABORTED")
      throw new Error("Website request timed out.");
    if (error.response?.status === 404)
      throw new Error("Website not found (404).");
    throw new Error(`Failed to fetch website content: ${error.message}`);
  }
};
