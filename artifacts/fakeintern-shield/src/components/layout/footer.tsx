import { Shield } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t bg-muted/40 py-8 md:py-12 mt-16 border-t-border/50">
      <div className="container mx-auto flex flex-col items-center justify-center gap-4 text-center max-w-5xl px-4 md:px-8">
        <div className="flex flex-col items-center justify-center gap-2 font-semibold text-muted-foreground">
          <Shield className="h-5 w-5" />
          <span>FakeIntern Shield</span>
        </div>
        <p className="text-sm text-muted-foreground max-w-md text-center">
          Verify your job postings instantly. Professional safety net powered by AI to help students spot scams before it's too late.
        </p>
      </div>
    </footer>
  );
}
