import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Hero } from "@/components/home/hero";
import { AnalysisSection } from "@/components/home/analysis-section";
import { HowItWorks } from "@/components/home/how-it-works";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-background font-sans">
      <Navbar />
      <main className="flex-1 flex flex-col items-center">
        <Hero />
        <AnalysisSection />
        <HowItWorks />
      </main>
      <Footer />
    </div>
  );
}
