export function Hero() {
  return (
    <section className="w-full py-16 md:py-24 lg:py-32 bg-gradient-to-b from-primary/5 to-transparent text-center px-4">
      <div className="container max-w-4xl mx-auto space-y-6">
        <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-primary/10 text-primary hover:bg-primary/20 mb-4">
          Protecting Students Worldwide
        </div>
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground">
          FakeIntern Shield
        </h1>
        <p className="text-xl md:text-2xl text-muted-foreground font-medium max-w-2xl mx-auto">
          Verify your job postings instantly.
        </p>
        <p className="text-base text-muted-foreground max-w-xl mx-auto">
          Powered by AI to help students spot scams before it's too late. Trust your career path with a professional safety net.
        </p>
      </div>
    </section>
  );
}
