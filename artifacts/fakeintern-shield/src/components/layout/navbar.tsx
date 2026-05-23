import { Shield } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 max-w-5xl items-center px-4 md:px-8">
        <div className="flex items-center gap-2 font-bold text-lg text-primary tracking-tight">
          <Shield className="h-6 w-6 text-primary" strokeWidth={2.5} />
          <span>FakeIntern Shield</span>
        </div>
      </div>
    </header>
  );
}
