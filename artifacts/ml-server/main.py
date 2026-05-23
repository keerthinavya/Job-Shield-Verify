import os
import re
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List

BASE_PATH = "/ml-api"

app = FastAPI(root_path=BASE_PATH)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class JobPostingInput(BaseModel):
    text: str


class RedFlag(BaseModel):
    category: str
    description: str
    severity: str


class AnalysisResult(BaseModel):
    verdict: str
    riskScore: int
    summary: str
    redFlags: List[RedFlag]
    greenFlags: List[str]


KEYWORD_FLAGS = [
    (
        r"\bguaranteed\b",
        "Guaranteed Income Claim",
        "The posting uses 'guaranteed', a common tactic in scam listings to lure applicants with unrealistic income promises.",
        "high",
    ),
    (
        r"wire transfer",
        "Wire Transfer Request",
        "Mentioning wire transfers is a major red flag — legitimate employers never ask candidates to send money.",
        "high",
    ),
    (
        r"no experience required",
        "No Experience Required",
        "'No experience required' for a paid role is often used in scam postings to attract vulnerable applicants.",
        "medium",
    ),
    (
        r"\btelegram\b",
        "Telegram Contact",
        "Legitimate employers rarely conduct hiring via Telegram. It is commonly used by scammers to avoid traceable communication.",
        "high",
    ),
    (
        r"whatsapp\s+(interview|hiring|recruitment|contact)",
        "WhatsApp Interview",
        "Conducting interviews over WhatsApp rather than video call or in person is a strong indicator of a fraudulent posting.",
        "high",
    ),
    (
        r"make money fast",
        "Make Money Fast",
        "'Make money fast' language is a hallmark of get-rich-quick scams, not legitimate employment.",
        "high",
    ),
    (
        r"training fee|registration fee|starter kit fee",
        "Upfront Fee Required",
        "Asking candidates to pay a training or registration fee is a clear sign of a scam. Legitimate employers never charge applicants.",
        "high",
    ),
    (
        r"unlimited (earning|income|pay)",
        "Unlimited Earnings Claim",
        "Promising 'unlimited earnings' is a deceptive tactic common in pyramid schemes and fraudulent job postings.",
        "high",
    ),
    (
        r"urgently (hiring|needed|required)",
        "Urgent Hiring Pressure",
        "Extreme urgency language pressures applicants into skipping due diligence, a tactic frequently used in scam postings.",
        "medium",
    ),
    (
        r"send (your|us) (personal|bank|financial)",
        "Sensitive Information Request",
        "Requesting personal, bank, or financial information during the application stage is a major security red flag.",
        "high",
    ),
    (
        r"@gmail\.com|@yahoo\.com|@hotmail\.com",
        "Personal Email Domain",
        "Contact email uses a personal domain (Gmail, Yahoo, Hotmail) rather than a corporate address, which is unusual for a legitimate company.",
        "medium",
    ),
    (
        r"\bmulti.?level\b|mlm\b|referral bonus",
        "Multi-Level Marketing Indicator",
        "References to multi-level marketing, MLM, or referral bonuses suggest a commission-based pyramid structure rather than standard employment.",
        "high",
    ),
]

GREEN_FLAG_PATTERNS = [
    (r"\b(interview|interviews|interviewing)\b", "References a formal interview process"),
    (r"\b(bachelor|master|degree|diploma|certification)\b", "Requires formal educational qualifications"),
    (r"\b(experience|years? of experience|background in)\b", "Specifies relevant experience requirements"),
    (r"\b(salary|compensation|pay range|\$\d+k?)\b", "States a clear compensation range"),
    (r"\b(health|dental|vision|insurance|benefits|pto|vacation)\b", "Mentions employee benefits"),
    (r"\b(linkedin|glassdoor|indeed|company website)\b", "References verifiable company presence"),
]


def analyze(text: str) -> AnalysisResult:
    lower = text.lower()

    found_flags: List[RedFlag] = []
    for pattern, category, description, severity in KEYWORD_FLAGS:
        if re.search(pattern, lower):
            found_flags.append(
                RedFlag(category=category, description=description, severity=severity)
            )

    high = sum(1 for f in found_flags if f.severity == "high")
    medium = sum(1 for f in found_flags if f.severity == "medium")
    low = sum(1 for f in found_flags if f.severity == "low")

    risk_score = min(100, high * 22 + medium * 10 + low * 4)

    if risk_score >= 44 or high >= 2:
        verdict = "likely_fake"
        summary = (
            f"This job posting contains {len(found_flags)} suspicious element(s), "
            f"including {high} high-severity red flag(s). "
            "It closely matches known patterns of fraudulent job listings targeting students. "
            "We strongly recommend avoiding this posting."
        )
    elif risk_score >= 20 or high == 1:
        verdict = "suspicious"
        summary = (
            "This posting shows some concerning signals. "
            "Independently verify the company on LinkedIn or Glassdoor before proceeding, "
            "and never provide personal or financial information during the application stage."
        )
    else:
        verdict = "likely_legitimate"
        summary = (
            "No major red flags were detected in this posting. "
            "It appears to follow the patterns of a legitimate job listing. "
            "As always, verify the company independently before sharing personal information."
        )

    green_flags: List[str] = []
    for pattern, label in GREEN_FLAG_PATTERNS:
        if re.search(pattern, lower):
            green_flags.append(label)

    return AnalysisResult(
        verdict=verdict,
        riskScore=risk_score,
        summary=summary,
        redFlags=found_flags,
        greenFlags=green_flags,
    )


@app.get("/healthz")
async def health():
    return {"status": "ok"}


@app.post("/analyze", response_model=AnalysisResult)
async def analyze_endpoint(body: JobPostingInput):
    return analyze(body.text)


if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=False)
