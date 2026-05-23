import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAnalysisResult } from "@/lib/analysis-context";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, ShieldCheck, CheckCircle2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AnalysisResult } from "@workspace/api-client-react/src/generated/api.schemas";
import { motion, AnimatePresence } from "framer-motion";

async function callMlAnalyze(text: string): Promise<AnalysisResult> {
  const res = await fetch("/api/ml-analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Unknown error" }));
    throw new Error(err.detail ?? "Analysis failed");
  }
  return res.json();
}

export function AnalysisSection() {
  const [jobText, setJobText] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [, setLocation] = useLocation();
  const { setResult } = useAnalysisResult();
  const [scanStep, setScanStep] = useState(0);

  useEffect(() => {
    let t1: ReturnType<typeof setTimeout>;
    let t2: ReturnType<typeof setTimeout>;
    let t3: ReturnType<typeof setTimeout>;
    if (isPending) {
      setScanStep(0);
      t1 = setTimeout(() => setScanStep(1), 300);
      t2 = setTimeout(() => setScanStep(2), 1800);
      t3 = setTimeout(() => setScanStep(3), 3200);
    } else {
      setScanStep(0);
    }
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [isPending]);

  const handleAnalyze = async () => {
    if (!jobText.trim() || jobText.length < 10) return;
    setIsPending(true);
    setError(null);

    try {
      const data = await callMlAnalyze(jobText);
      // add artificial delay to let animation finish if API is too fast
      await new Promise((resolve) => setTimeout(resolve, 3800));
      setResult(data);
      setLocation("/results");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed. Please try again.");
      setIsPending(false);
    }
  };

  return (
    <section className="w-full container max-w-4xl mx-auto px-3 sm:px-4 py-8 -mt-8 relative z-10">
      <div className="bg-card rounded-xl shadow-lg border relative overflow-hidden h-[450px] sm:h-[550px]">
        <AnimatePresence mode="wait">
          {isPending ? (
            <motion.div
              key="scanning"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-gradient-to-b from-card to-blue-50/50 flex flex-col items-center justify-center p-6 md:p-8"
            >
              <div className="relative mb-6">
                <motion.div
                  className="absolute inset-0 bg-primary/20 rounded-full"
                  animate={{ scale: [1, 1.4, 1], opacity: [0.6, 1, 0.6] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                />
                <ShieldCheck className="w-16 h-16 text-primary relative z-10" />
              </div>
              <h2 className="text-2xl font-bold mb-8">Scanning for threats...</h2>
              <div className="space-y-4 w-full max-w-sm">
                <AnimatePresence>
                  {scanStep >= 1 && (
                    <motion.div
                      key="step1"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-3 text-sm font-medium"
                    >
                      {scanStep > 1 ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      ) : (
                        <Loader2 className="w-5 h-5 text-muted-foreground animate-spin" />
                      )}
                      <span className={scanStep > 1 ? "text-muted-foreground" : ""}>
                        Checking for suspicious keywords...
                      </span>
                    </motion.div>
                  )}
                  {scanStep >= 2 && (
                    <motion.div
                      key="step2"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-3 text-sm font-medium"
                    >
                      {scanStep > 2 ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      ) : (
                        <Loader2 className="w-5 h-5 text-muted-foreground animate-spin" />
                      )}
                      <span className={scanStep > 2 ? "text-muted-foreground" : ""}>
                        Analyzing keyword combinations...
                      </span>
                    </motion.div>
                  )}
                  {scanStep >= 3 && (
                    <motion.div
                      key="step3"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-3 text-sm font-medium"
                    >
                      <Loader2 className="w-5 h-5 text-muted-foreground animate-spin" />
                      <span>Calculating risk score...</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-4 sm:p-6 md:p-8 space-y-6 h-full flex flex-col"
            >
              <div className="space-y-2 shrink-0">
                <h2 className="text-2xl font-semibold tracking-tight">Analyze a Job Posting</h2>
                <p className="text-sm text-muted-foreground">
                  Paste the entire job description below to check for red flags and scams.
                </p>
              </div>

              <div className="space-y-3 flex-1 flex flex-col min-h-0">
                <Textarea
                  placeholder="Paste the full job posting here..."
                  className="flex-1 min-h-[180px] sm:min-h-[250px] resize-none text-base p-4"
                  value={jobText}
                  onChange={(e) => setJobText(e.target.value)}
                  data-testid="input-job-posting"
                />
                <div className="flex justify-between items-center text-xs text-muted-foreground shrink-0">
                  <span>Minimum 10 characters required</span>
                  <span data-testid="text-char-count">{jobText.length} characters</span>
                </div>
              </div>

              {error && (
                <Alert variant="destructive" className="shrink-0">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button
                className="w-full h-12 text-lg font-medium shrink-0"
                size="lg"
                disabled={jobText.length < 10 || isPending}
                onClick={handleAnalyze}
                data-testid="button-analyze"
              >
                <ShieldCheck className="mr-2 h-5 w-5" />
                Analyze Now
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
