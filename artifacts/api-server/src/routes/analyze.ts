import { Router, type IRouter } from "express";
import OpenAI from "openai";
import { AnalyzeJobPostingBody, AnalyzeJobPostingResponse } from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router: IRouter = Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

router.post("/analyze", async (req, res): Promise<void> => {
  const parsed = AnalyzeJobPostingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { text } = parsed.data;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 1500,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `You are an expert job posting fraud detection AI. Your job is to analyze job postings and identify whether they are legitimate or fake/scam postings targeting students and job seekers.

Analyze the provided job posting and return a JSON object with EXACTLY this structure:
{
  "verdict": "likely_legitimate" | "suspicious" | "likely_fake",
  "riskScore": <integer 0-100 where 0=definitely safe, 100=definitely fake>,
  "summary": "<2-3 sentence plain-language summary of your analysis>",
  "redFlags": [
    {
      "category": "<short category name>",
      "description": "<specific explanation of this red flag in this posting>",
      "severity": "low" | "medium" | "high"
    }
  ],
  "greenFlags": ["<positive signal 1>", "<positive signal 2>"]
}

Common red flags to check for:
- Vague or no company name / contact info
- Requests for personal/financial info upfront
- Unusually high pay for minimal work or qualifications
- Grammar and spelling errors
- Generic or copied job descriptions
- No specific skills or requirements listed
- Requests to pay for training, equipment, or background checks
- Work from home with no company details
- Too-good-to-be-true benefits
- Pressure tactics or urgent language
- Using personal email addresses (gmail, yahoo, etc.) instead of company domains
- Asking for bank account details during the application

Common green flags:
- Named company with verifiable online presence
- Specific required skills and qualifications
- Clear compensation range
- Specific location or team description
- Professional contact info with company email domain
- Mentions of real tools/technologies
- Reasonable pay for the role
- Mentions of interview process`,
        },
        {
          role: "user",
          content: `Please analyze this job posting:\n\n${text}`,
        },
      ],
    });

    const raw = completion.choices[0]?.message?.content;
    if (!raw) {
      res.status(500).json({ error: "No response from AI" });
      return;
    }

    let parsed_result;
    try {
      parsed_result = JSON.parse(raw);
    } catch {
      req.log.error({ raw }, "Failed to parse AI response as JSON");
      res.status(500).json({ error: "Invalid AI response format" });
      return;
    }

    if (!parsed_result.cooccurrenceWarnings) {
      parsed_result.cooccurrenceWarnings = [];
    }
    const validated = AnalyzeJobPostingResponse.safeParse(parsed_result);
    if (!validated.success) {
      req.log.error({ errors: validated.error.message, raw: parsed_result }, "AI response failed schema validation");
      res.status(500).json({ error: "AI response did not match expected format" });
      return;
    }

    res.json(validated.data);
  } catch (err) {
    logger.error({ err }, "OpenAI API error");
    res.status(500).json({ error: "Failed to analyze job posting" });
  }
});

export default router;
