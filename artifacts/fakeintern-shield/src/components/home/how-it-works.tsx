import { ClipboardPaste, Cpu, ShieldCheck } from "lucide-react";

export function HowItWorks() {
  const steps = [
    {
      title: "1. Paste the posting",
      description: "Copy the full text of any job or internship posting and paste it into our secure analyzer.",
      icon: ClipboardPaste,
    },
    {
      title: "2. AI analysis",
      description: "Our trained model scans the text for common scam patterns, vague compensation, and red flags.",
      icon: Cpu,
    },
    {
      title: "3. Get your verdict",
      description: "Receive a clear risk score and detailed breakdown to help you decide if it's safe to apply.",
      icon: ShieldCheck,
    },
  ];

  return (
    <section className="w-full py-16 md:py-24 px-4 bg-muted/30 mt-16 w-full">
      <div className="container mx-auto max-w-5xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold tracking-tight text-foreground">How It Works</h2>
          <p className="mt-4 text-lg text-muted-foreground">Three simple steps to protect yourself from employment scams.</p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 relative">
          <div className="hidden sm:block absolute top-1/2 left-0 right-0 h-px bg-border -translate-y-1/2 z-0" />
          
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div key={idx} className="relative z-10 flex flex-col items-center text-center space-y-4 bg-background p-6 rounded-xl border shadow-sm">
                <div className="p-4 bg-primary/10 text-primary rounded-full mb-2">
                  <Icon className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold">{step.title}</h3>
                <p className="text-muted-foreground">{step.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
