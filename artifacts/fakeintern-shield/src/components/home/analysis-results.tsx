import { motion } from "framer-motion";
import { AnalysisResult } from "@workspace/api-client-react/src/generated/api.schemas";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle, CheckCircle2, ShieldAlert, ArrowLeft, Info } from "lucide-react";

interface AnalysisResultsDisplayProps {
  result: AnalysisResult;
  onReset: () => void;
}

export function AnalysisResultsDisplay({ result, onReset }: AnalysisResultsDisplayProps) {
  const getVerdictDetails = (verdict: string) => {
    switch (verdict) {
      case "likely_legitimate":
        return { color: "bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-600", text: "Likely Legitimate", icon: CheckCircle2, ring: "ring-emerald-500" };
      case "suspicious":
        return { color: "bg-amber-500 hover:bg-amber-600 text-white border-amber-600", text: "Suspicious", icon: AlertTriangle, ring: "ring-amber-500" };
      case "likely_fake":
        return { color: "bg-red-500 hover:bg-red-600 text-white border-red-600", text: "Likely Fake", icon: ShieldAlert, ring: "ring-red-500" };
      default:
        return { color: "bg-gray-500 hover:bg-gray-600 text-white", text: "Unknown", icon: Info, ring: "ring-gray-500" };
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high": return "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800/50";
      case "medium": return "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800/50";
      case "low": return "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800/50";
      default: return "bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  const verdictDetails = getVerdictDetails(result.verdict);
  const VerdictIcon = verdictDetails.icon;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <Button variant="ghost" onClick={onReset} className="mb-2" data-testid="button-reset">
        <ArrowLeft className="mr-2 h-4 w-4" /> Analyze Another
      </Button>

      <div className="grid md:grid-cols-3 gap-6">
        <Card className={`md:col-span-1 border-t-4 border-t-${verdictDetails.color.split(' ')[0].replace('bg-', '')}`}>
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-lg text-muted-foreground font-medium">Verdict</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center space-y-6">
            <div className={`p-4 rounded-full bg-opacity-10 ${verdictDetails.color.replace('text-white', 'text-current')}`}>
              <VerdictIcon className={`h-12 w-12 ${verdictDetails.color.split(' ')[0].replace('bg-', 'text-')}`} />
            </div>
            <Badge className={`text-base py-1 px-4 ${verdictDetails.color}`} variant="outline">
              {verdictDetails.text}
            </Badge>
            
            <div className="w-full space-y-2 pt-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground font-medium">Risk Score</span>
                <span className="font-bold">{result.riskScore}/100</span>
              </div>
              <Progress value={result.riskScore} className="h-2" />
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Analysis Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-base leading-relaxed text-muted-foreground" data-testid="text-summary">
              {result.summary}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-red-600 dark:text-red-400">
              <AlertTriangle className="mr-2 h-5 w-5" />
              Red Flags
            </CardTitle>
            <CardDescription>Suspicious elements found in the posting.</CardDescription>
          </CardHeader>
          <CardContent>
            {result.redFlags.length > 0 ? (
              <ul className="space-y-4">
                {result.redFlags.map((flag, idx) => (
                  <li key={idx} className="space-y-1 bg-muted/50 p-3 rounded-lg border border-border/50">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm">{flag.category}</span>
                      <Badge variant="outline" className={`text-[10px] uppercase font-bold tracking-wider ${getSeverityColor(flag.severity)}`}>
                        {flag.severity}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{flag.description}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center justify-center p-6 text-center text-muted-foreground bg-muted/30 rounded-lg border border-dashed">
                <CheckCircle2 className="h-8 w-8 text-emerald-500 mb-2 opacity-50" />
                <p>No red flags detected in this posting.</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="mr-2 h-5 w-5" />
              Green Flags
            </CardTitle>
            <CardDescription>Positive elements that suggest legitimacy.</CardDescription>
          </CardHeader>
          <CardContent>
            {result.greenFlags.length > 0 ? (
              <ul className="space-y-3">
                {result.greenFlags.map((flag, idx) => (
                  <li key={idx} className="flex items-start bg-muted/50 p-3 rounded-lg border border-border/50">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 mr-3 mt-0.5 shrink-0" />
                    <span className="text-sm text-muted-foreground">{flag}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center justify-center p-6 text-center text-muted-foreground bg-muted/30 rounded-lg border border-dashed">
                <Info className="h-8 w-8 text-muted-foreground mb-2 opacity-30" />
                <p>No explicit green flags identified.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}
