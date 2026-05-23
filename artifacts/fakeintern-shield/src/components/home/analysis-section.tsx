import { useState } from "react";
import { useLocation } from "wouter";
import { useAnalysisResult } from "@/lib/analysis-context";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, ShieldCheck } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { AnalysisResult } from "@workspace/api-client-react/src/generated/api.schemas";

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

  const handleAnalyze = async () => {
    if (!jobText.trim() || jobText.length < 10) return;
    setIsPending(true);
    setError(null);

    try {
      const data = await callMlAnalyze(jobText);
      setResult(data);
      setLocation("/results");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed. Please try again.");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <section className="w-full container max-w-4xl mx-auto px-4 py-8 -mt-8">
      <div className="bg-card rounded-xl shadow-lg border p-6 md:p-8 space-y-6">
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold tracking-tight">Analyze a Job Posting</h2>
          <p className="text-sm text-muted-foreground">
            Paste the entire job description below to check for red flags and scams.
          </p>
        </div>

        <div className="space-y-3">
          <Textarea
            placeholder="Paste the full job posting here..."
            className="min-h-[250px] resize-y text-base p-4"
            value={jobText}
            onChange={(e) => setJobText(e.target.value)}
            data-testid="input-job-posting"
          />
          <div className="flex justify-between items-center text-xs text-muted-foreground">
            <span>Minimum 10 characters required</span>
            <span data-testid="text-char-count">{jobText.length} characters</span>
          </div>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Button
          className="w-full h-12 text-lg font-medium"
          size="lg"
          disabled={jobText.length < 10 || isPending}
          onClick={handleAnalyze}
          data-testid="button-analyze"
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <ShieldCheck className="mr-2 h-5 w-5" />
              Analyze Now
            </>
          )}
        </Button>
      </div>
    </section>
  );
}
