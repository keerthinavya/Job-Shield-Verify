import { createContext, useContext, useState } from "react";
import { AnalysisResult } from "@workspace/api-client-react/src/generated/api.schemas";

interface AnalysisContextValue {
  result: AnalysisResult | null;
  setResult: (result: AnalysisResult | null) => void;
}

const AnalysisContext = createContext<AnalysisContextValue>({
  result: null,
  setResult: () => {},
});

export function AnalysisProvider({ children }: { children: React.ReactNode }) {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  return (
    <AnalysisContext.Provider value={{ result, setResult }}>
      {children}
    </AnalysisContext.Provider>
  );
}

export function useAnalysisResult() {
  return useContext(AnalysisContext);
}
