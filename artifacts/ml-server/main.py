import os
import re
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Tuple, Set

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
    cooccurrenceWarnings: List[str]


# ---------------------------------------------------------------------------
# Individual keyword signals
# Each entry: (regex, category_name, description, severity, base_score)
# ---------------------------------------------------------------------------
KEYWORD_FLAGS: List[Tuple[str, str, str, str, int]] = [
    (
        r"\bguaranteed\b",
        "Guaranteed Income Claim",
        "The posting uses 'guaranteed', a common tactic in scam listings to lure applicants with unrealistic income promises.",
        "high",
        22,
    ),
    (
        r"wire transfer",
        "Wire Transfer Request",
        "Mentioning wire transfers is a major red flag — legitimate employers never ask candidates to send money.",
        "high",
        22,
    ),
    (
        r"no experience required",
        "No Experience Required",
        "'No experience required' for a paid role is often used in scam postings to attract vulnerable applicants.",
        "medium",
        10,
    ),
    (
        r"\btelegram\b",
        "Telegram Contact",
        "Legitimate employers rarely conduct hiring via Telegram. It is commonly used by scammers to avoid traceable communication.",
        "high",
        22,
    ),
    (
        r"whatsapp\s+(interview|hiring|recruitment|contact)",
        "WhatsApp Interview",
        "Conducting interviews over WhatsApp rather than video call or in person is a strong indicator of a fraudulent posting.",
        "high",
        22,
    ),
    (
        r"make money fast",
        "Make Money Fast",
        "'Make money fast' language is a hallmark of get-rich-quick scams, not legitimate employment.",
        "high",
        22,
    ),
    (
        r"training fee|registration fee|starter kit fee",
        "Upfront Fee Required",
        "Asking candidates to pay a training or registration fee is a clear sign of a scam. Legitimate employers never charge applicants.",
        "high",
        22,
    ),
    (
        r"unlimited (earning|income|pay)",
        "Unlimited Earnings Claim",
        "Promising 'unlimited earnings' is a deceptive tactic common in pyramid schemes and fraudulent job postings.",
        "high",
        22,
    ),
    (
        r"urgently (hiring|needed|required)",
        "Urgent Hiring Pressure",
        "Extreme urgency language pressures applicants into skipping due diligence, a tactic frequently used in scam postings.",
        "medium",
        10,
    ),
    (
        r"send (your|us) (personal|bank|financial)",
        "Sensitive Information Request",
        "Requesting personal, bank, or financial information during the application stage is a major security red flag.",
        "high",
        22,
    ),
    (
        r"@gmail\.com|@yahoo\.com|@hotmail\.com",
        "Personal Email Domain",
        "Contact email uses a personal domain (Gmail, Yahoo, Hotmail) rather than a corporate address, which is unusual for a legitimate company.",
        "medium",
        10,
    ),
    (
        r"\bmulti.?level\b|mlm\b|referral bonus",
        "Multi-Level Marketing Indicator",
        "References to multi-level marketing, MLM, or referral bonuses suggest a commission-based pyramid structure rather than standard employment.",
        "high",
        22,
    ),
]

# ---------------------------------------------------------------------------
# Co-occurrence rules
# Each entry: (frozenset of categories that must ALL appear, bonus_score, label, explanation)
# Bonus is added on top of individual base scores when the combo is detected.
# Combos are not capped individually — total is capped at 100.
# ---------------------------------------------------------------------------
COOCCURRENCE_RULES: List[Tuple[Set[str], int, str, str]] = [
    (
        {"Telegram Contact", "Guaranteed Income Claim"},
        20,
        "Scam Channel + False Promise",
        "Untrackable Telegram contact combined with guaranteed income promises is one of the most common student-scam fingerprints.",
    ),
    (
        {"Wire Transfer Request", "Telegram Contact"},
        30,
        "Financial Fraud via Untracked Channel",
        "Requesting wire transfers through Telegram is textbook financial fraud — money sent this way is virtually unrecoverable.",
    ),
    (
        {"Wire Transfer Request", "Personal Email Domain"},
        25,
        "Financial Request from Unverified Sender",
        "A wire-transfer request combined with a personal email (not a corporate domain) is a strong identity-and-money fraud signal.",
    ),
    (
        {"Guaranteed Income Claim", "Unlimited Earnings Claim"},
        25,
        "Get-Rich-Quick Scheme Pattern",
        "Guaranteed income paired with unlimited earnings claims is a double-signal for get-rich-quick or pyramid-scheme recruitment.",
    ),
    (
        {"No Experience Required", "Guaranteed Income Claim"},
        15,
        "Easy-Money Lure Pattern",
        "Promising guaranteed pay with zero experience needed deliberately targets inexperienced applicants who may not recognise the scam.",
    ),
    (
        {"Upfront Fee Required", "Urgent Hiring Pressure"},
        25,
        "Pressure + Financial Exploitation",
        "Urgency pressure combined with an upfront fee is designed to rush applicants into paying before they can think critically.",
    ),
    (
        {"Multi-Level Marketing Indicator", "Guaranteed Income Claim"},
        20,
        "Pyramid Scheme Pattern",
        "MLM language together with guaranteed income is a classic pyramid-scheme recruitment script.",
    ),
    (
        {"WhatsApp Interview", "No Experience Required"},
        20,
        "Unverified Rapid-Hire Scam",
        "Hiring over WhatsApp while requiring no experience suggests a fraudulent mass-recruitment operation targeting large volumes of applicants.",
    ),
    (
        {"No Experience Required", "Upfront Fee Required"},
        25,
        "Fee-for-Work Exploitation",
        "Combining 'no experience required' with an upfront fee is a predatory pattern targeting students desperate for entry-level work.",
    ),
    (
        {"Sensitive Information Request", "Urgent Hiring Pressure"},
        25,
        "Coerced Data Theft",
        "Urgently requesting sensitive personal or financial information is a pressure tactic used for identity theft or financial fraud.",
    ),
    (
        {"Telegram Contact", "Upfront Fee Required"},
        28,
        "Untraceable Payment Scheme",
        "Combining a fee requirement with Telegram contact ensures the transaction stays off official channels and is nearly impossible to dispute.",
    ),
    (
        {"Wire Transfer Request", "Urgent Hiring Pressure"},
        28,
        "Rushed Financial Extraction",
        "Pairing wire-transfer demands with urgency language is designed to extract money before the applicant can seek advice.",
    ),
    (
        {"Make Money Fast", "No Experience Required"},
        18,
        "Opportunistic Scam Double-Signal",
        "'Make money fast' paired with 'no experience required' is a textbook opportunistic scam pitch targeting students new to the job market.",
    ),
    (
        {"Guaranteed Income Claim", "Upfront Fee Required"},
        28,
        "Pay-to-Earn Fraud",
        "Guaranteeing income while charging an upfront fee is a pay-to-earn scam: the fee is the real revenue, the job never materialises.",
    ),
    (
        {"Multi-Level Marketing Indicator", "No Experience Required"},
        15,
        "MLM Mass-Recruitment Pattern",
        "MLM schemes deliberately target inexperienced applicants — 'no experience required' is a deliberate recruitment lever.",
    ),
]

GREEN_FLAG_PATTERNS = [
    (r"\b(interview|interviews|interviewing)\b", "References a formal interview process"),
    (r"\b(bachelor|master|degree|diploma|certification)\b", "Requires formal educational qualifications"),
    (r"\b(experience|years? of experience|background in)\b", "Specifies relevant experience requirements"),
    (r"\b(salary|compensation|pay range|\$\d+k?)\b", "States a clear compensation range"),
    (r"\b(health|dental|vision|insurance|benefits|pto|vacation)\b", "Mentions employee benefits"),
    (r"\b(linkedin|glassdoor|indeed|company website)\b", "References verifiable company presence"),
    (r"\b(hybrid|onsite|office|headquarters)\b", "Mentions a physical workplace"),
    (r"\b(background check|reference|references)\b", "Follows standard hiring verification practices"),
]


def analyze(text: str) -> AnalysisResult:
    lower = text.lower()

    # --- Step 1: detect individual keyword flags ---
    found_flags: List[RedFlag] = []
    found_categories: Set[str] = set()
    base_score = 0

    for pattern, category, description, severity, pts in KEYWORD_FLAGS:
        if re.search(pattern, lower):
            found_flags.append(RedFlag(category=category, description=description, severity=severity))
            found_categories.add(category)
            base_score += pts

    # --- Step 2: apply co-occurrence bonuses ---
    combo_bonus = 0
    cooccurrence_warnings: List[str] = []

    for combo_set, bonus, label, explanation in COOCCURRENCE_RULES:
        if combo_set.issubset(found_categories):
            combo_bonus += bonus
            cooccurrence_warnings.append(f"{label}: {explanation}")

    # --- Step 3: compute final risk score ---
    # Co-occurrence bonus is weighted at 0.6x to prevent runaway stacking,
    # then added to base. Total is capped at 100.
    raw_score = base_score + int(combo_bonus * 0.6)
    risk_score = min(100, raw_score)

    # --- Step 4: determine verdict ---
    high_count = sum(1 for f in found_flags if f.severity == "high")
    combo_count = len(cooccurrence_warnings)

    if risk_score >= 44 or high_count >= 2 or combo_count >= 2:
        verdict = "likely_fake"
        combo_note = (
            f" {combo_count} dangerous keyword combination{'s were' if combo_count > 1 else ' was'} also detected, "
            "further amplifying the risk."
            if combo_count > 0
            else ""
        )
        summary = (
            f"This posting contains {len(found_flags)} suspicious element(s) "
            f"including {high_count} high-severity red flag(s).{combo_note} "
            "It closely matches known patterns of fraudulent job listings targeting students. "
            "We strongly recommend avoiding this posting and reporting it to your university career office."
        )
    elif risk_score >= 20 or high_count >= 1 or combo_count >= 1:
        verdict = "suspicious"
        combo_note = (
            f" Notably, {combo_count} suspicious keyword combination{'s were' if combo_count > 1 else ' was'} detected — "
            "these patterns rarely appear together in legitimate postings."
            if combo_count > 0
            else ""
        )
        summary = (
            f"This posting shows some concerning signals.{combo_note} "
            "Independently verify the company on LinkedIn or Glassdoor before proceeding, "
            "and never provide personal or financial information during the application stage."
        )
    else:
        verdict = "likely_legitimate"
        summary = (
            "No red flags or suspicious keyword combinations were detected in this posting. "
            "It appears to follow the patterns of a legitimate job listing. "
            "As always, verify the company independently before sharing any personal information."
        )

    # --- Step 5: green flags (suppress if likely_fake to avoid false reassurance) ---
    green_flags: List[str] = []
    if verdict != "likely_fake":
        for pattern, label in GREEN_FLAG_PATTERNS:
            if re.search(pattern, lower):
                green_flags.append(label)

    return AnalysisResult(
        verdict=verdict,
        riskScore=risk_score,
        summary=summary,
        redFlags=found_flags,
        greenFlags=green_flags,
        cooccurrenceWarnings=cooccurrence_warnings,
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
