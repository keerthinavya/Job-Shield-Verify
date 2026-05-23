import { useState } from "react";
import { useAnalyzeJobPosting } from "@workspace/api-client-react";
import { AnalysisResult } from "@workspace/api-client-react/src/generated/api.schemas";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, ShieldCheck } from "lucide-react";
import { AnalysisResultsDisplay } from "./analysis-results";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

export function AnalysisSection() {
  const [jobText, setJobText] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const analyze = useAnalyzeJobPosting();

  const handleAnalyze = () => {
    if (!jobText.trim() || jobText.length < 10) return;
    
    analyze.mutate({ data: { text: jobText } }, {
      onSuccess: (data) => {
        setResult(data);
      }
    });
  };

  const handleReset = () => {
    setJobText("");
    setResult(null);
    analyze.reset();
  };

  return (
    <section className="w-full container max-w-4xl mx-auto px-4 py-8 -mt-8">
      {!result ? (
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

          {analyze.isError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>
                There was a problem analyzing the job posting. Please try again.
              </AlertDescription>
            </Alert>
          )}

          <Button 
            className="w-full h-12 text-lg font-medium" 
            size="lg" 
            disabled={jobText.length < 10 || analyze.isPending}
            onClick={handleAnalyze}
            data-testid="button-analyze"
          >
            {analyze.isPending ? (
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
      ) : (
        <AnalysisResultsDisplay result={result} onReset={handleReset} />
      )}
    </section>
  );
}
