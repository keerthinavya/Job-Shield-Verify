import { Shield } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useAnalysisResult } from "@/lib/analysis-context";

export function Navbar() {
  const [, setLocation] = useLocation();
  const { result } = useAnalysisResult();

  const handleReportClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (result) {
      setLocation("/results");
      // Could pass state here or just rely on the results page to show the modal if we wanted to
      // For now we just navigate to results page
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 max-w-5xl items-center justify-between px-4 md:px-8">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg text-primary tracking-tight">
          <Shield className="h-6 w-6 text-primary" strokeWidth={2.5} />
          <span className="flex items-center gap-2">
            FakeIntern Shield
            <span className="hidden md:inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground ml-2">
              Free · No signup
            </span>
          </span>
        </Link>
        <div className="flex items-center gap-4">
          <a
            href="#"
            onClick={handleReportClick}
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Report a Job
          </a>
        </div>
      </div>
    </header>
  );
}
