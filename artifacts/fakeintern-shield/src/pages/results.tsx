import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useAnalysisResult } from "@/lib/analysis-context";
import { AnalysisResult } from "@workspace/api-client-react/src/generated/api.schemas";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ArrowLeft, AlertTriangle, CheckCircle2, ShieldAlert, Zap, Flag } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ReportJobModal } from "@/components/home/report-job-modal";

function CircularProgress({ value, verdict }: { value: number; verdict: string }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  const strokeColor =
    verdict === "likely_legitimate"
      ? "#10b981"
      : verdict === "suspicious"
      ? "#f59e0b"
      : "#ef4444";

  return (
    <div className="relative w-28 h-28 sm:w-36 sm:h-36 flex items-center justify-center shrink-0" data-testid="circular-progress">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          className="text-muted/30"
        />
        <motion.circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-xl sm:text-2xl font-bold" data-testid="text-confidence-score">{value}</span>
        <span className="text-[10px] sm:text-xs text-muted-foreground">/ 100</span>
      </div>
    </div>
  );
}

function getVerdictDetails(verdict: AnalysisResult["verdict"]) {
  switch (verdict) {
    case "likely_legitimate":
      return {
        label: "Real",
        badgeClass: "bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-600",
        borderClass: "border-t-emerald-500",
        icon: CheckCircle2,
        iconClass: "text-emerald-500",
        heading: "This posting looks legitimate.",
      };
    case "suspicious":
      return {
        label: "Suspicious",
        badgeClass: "bg-amber-500 hover:bg-amber-600 text-white border-amber-600",
        borderClass: "border-t-amber-500",
        icon: AlertTriangle,
        iconClass: "text-amber-500",
        heading: "Proceed with caution.",
      };
    case "likely_fake":
      return {
        label: "Fake",
        badgeClass: "bg-red-500 hover:bg-red-600 text-white border-red-600",
        borderClass: "border-t-red-500",
        icon: ShieldAlert,
        iconClass: "text-red-500",
        heading: "This posting is likely a scam.",
      };
  }
}

function getSeverityClass(severity: string) {
  switch (severity) {
    case "high":
      return "bg-red-50 border-red-200 text-red-800";
    case "medium":
      return "bg-amber-50 border-amber-200 text-amber-800";
    default:
      return "bg-blue-50 border-blue-200 text-blue-800";
  }
}

function getSeverityBadgeClass(severity: string) {
  switch (severity) {
    case "high":
      return "bg-red-100 text-red-700 border-red-200";
    case "medium":
      return "bg-amber-100 text-amber-700 border-amber-200";
    default:
      return "bg-blue-100 text-blue-700 border-blue-200";
  }
}

export default function Results() {
  const { result } = useAnalysisResult();
  const [, setLocation] = useLocation();
  const [reportModalOpen, setReportModalOpen] = useState(false);

  useEffect(() => {
    if (!result) {
      setLocation("/");
    }
  }, [result, setLocation]);

  if (!result) return null;

  const verdict = getVerdictDetails(result.verdict);
  const VerdictIcon = verdict.icon;

  return (
    <div className="min-h-screen flex flex-col bg-background font-sans">
      <Navbar />
      <main className="flex-1 container max-w-4xl mx-auto px-3 sm:px-4 py-6 sm:py-10 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
            <Button
              variant="ghost"
              onClick={() => setLocation("/")}
              data-testid="button-back-home"
              className="-ml-2 w-full sm:w-auto justify-start"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Button>
            
            <Button
              variant="outline"
              onClick={() => setReportModalOpen(true)}
              className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 w-full sm:w-auto"
              data-testid="button-report-job"
            >
              <Flag className="mr-2 h-4 w-4" />
              Report This Job
            </Button>
          </div>

          <ReportJobModal open={reportModalOpen} onOpenChange={setReportModalOpen} />

          {/* Result Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <Card className={`border-t-4 ${verdict.borderClass} shadow-sm rounded-xl mb-8`} data-testid="card-result">
              <CardContent className="p-4 sm:p-6 md:p-8">
                <div className="flex flex-col md:flex-row items-center gap-6 sm:gap-8">
                  {/* Circular confidence */}
                  <div className="flex flex-col items-center gap-3 shrink-0">
                    <CircularProgress value={result.riskScore} verdict={result.verdict} />
                    <span className="text-sm text-muted-foreground font-medium">Risk Score</span>
                  </div>

                  {/* Verdict + summary */}
                  <div className="flex-1 flex flex-col gap-4 text-center md:text-left">
                    <div className="flex flex-col md:flex-row items-center md:items-start gap-3">
                      <div className="p-2 rounded-full bg-muted/50">
                        <VerdictIcon className={`h-7 w-7 ${verdict.iconClass}`} />
                      </div>
                      <div>
                        <Badge
                          className={`text-sm py-1 px-4 mb-1 ${verdict.badgeClass}`}
                          variant="outline"
                          data-testid="badge-verdict"
                        >
                          {verdict.label}
                        </Badge>
                        <p className="text-lg font-semibold mt-1">{verdict.heading}</p>
                      </div>
                    </div>
                    <p className="text-muted-foreground leading-relaxed" data-testid="text-summary">
                      {result.summary}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Co-occurrence Warnings */}
          {result.cooccurrenceWarnings && result.cooccurrenceWarnings.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.18 }}
            >
              <Card className="shadow-sm rounded-xl mb-6 border-orange-200 bg-orange-50/60">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-orange-700 text-base">
                    <Zap className="h-4 w-4 fill-orange-400 text-orange-500" />
                    Dangerous Keyword Combinations Detected
                  </CardTitle>
                  <CardDescription className="text-orange-700/70">
                    These flag combinations are statistically more predictive of fraud than any single keyword alone. Each amplified the risk score.
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-4 sm:p-6 pt-0">
                  <ul className="space-y-2" data-testid="list-cooccurrence-warnings">
                    {result.cooccurrenceWarnings.map((warning, idx) => {
                      const colonIdx = warning.indexOf(":");
                      const label = colonIdx > -1 ? warning.slice(0, colonIdx).trim() : warning;
                      const explanation = colonIdx > -1 ? warning.slice(colonIdx + 1).trim() : "";
                      return (
                        <motion.li
                          key={idx}
                          initial={{ opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3, delay: 0.2 + idx * 0.06 }}
                          className="flex items-start gap-3 p-3 rounded-lg bg-orange-100/80 border border-orange-200"
                          data-testid={`item-cooccurrence-${idx}`}
                        >
                          <Zap className="h-4 w-4 text-orange-500 mt-0.5 shrink-0" />
                          <div>
                            <span className="font-semibold text-sm text-orange-800">{label}</span>
                            {explanation && (
                              <p className="text-xs text-orange-700/80 mt-0.5">{explanation}</p>
                            )}
                          </div>
                        </motion.li>
                      );
                    })}
                  </ul>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Red Flags */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card className="shadow-sm rounded-xl mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-600">
                  <AlertTriangle className="h-5 w-5" />
                  Detected Red Flags
                </CardTitle>
                <CardDescription>
                  {result.redFlags.length > 0
                    ? `${result.redFlags.length} suspicious element${result.redFlags.length > 1 ? "s" : ""} found in this posting.`
                    : "No red flags detected in this posting."}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 pt-0">
                {result.redFlags.length > 0 ? (
                  <ul className="space-y-3" data-testid="list-red-flags">
                    {result.redFlags.map((flag, idx) => (
                      <motion.li
                        key={idx}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: 0.25 + idx * 0.07 }}
                        className={`flex items-start gap-3 p-4 rounded-lg border ${getSeverityClass(flag.severity)}`}
                        data-testid={`item-red-flag-${idx}`}
                      >
                        <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 opacity-70" />
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="font-semibold text-sm">{flag.category}</span>
                            <Badge
                              variant="outline"
                              className={`text-[10px] uppercase font-bold tracking-wide ${getSeverityBadgeClass(flag.severity)}`}
                              data-testid={`badge-severity-${idx}`}
                            >
                              {flag.severity}
                            </Badge>
                          </div>
                          <p className="text-sm opacity-80">{flag.description}</p>
                        </div>
                      </motion.li>
                    ))}
                  </ul>
                ) : (
                  <div className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground bg-muted/30 rounded-lg border border-dashed">
                    <CheckCircle2 className="h-8 w-8 text-emerald-500 mb-2 opacity-60" />
                    <p>No red flags were detected.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Green Flags */}
          {result.greenFlags.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.35 }}
            >
              <Card className="shadow-sm rounded-xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-emerald-600">
                    <CheckCircle2 className="h-5 w-5" />
                    Positive Signals
                  </CardTitle>
                  <CardDescription>Elements that suggest this posting may be legitimate.</CardDescription>
                </CardHeader>
                <CardContent className="p-4 sm:p-6 pt-0">
                  <ul className="space-y-2" data-testid="list-green-flags">
                    {result.greenFlags.map((flag, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3 p-3 rounded-lg bg-emerald-50 border border-emerald-100"
                        data-testid={`item-green-flag-${idx}`}
                      >
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
                        <span className="text-sm text-emerald-800">{flag}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Bottom actions */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="pt-8 flex flex-col sm:flex-row justify-center gap-3"
          >
            <Button
              size="lg"
              variant="outline"
              onClick={() => setLocation("/")}
              data-testid="button-back-home-bottom"
              className="w-full sm:w-auto px-8"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Button>
          </motion.div>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
}
