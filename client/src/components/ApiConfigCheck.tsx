import React, { useEffect, useState } from "react";
import { apiClient } from "@/lib/api";
import { AlertCircle } from "lucide-react";

export function ApiConfigCheck({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [apiBase, setApiBase] = useState("");

  useEffect(() => {
    // Check if API is configured
    const ready = apiClient.isReady();
    const base = apiClient.getBase();

    setIsReady(ready);
    setApiBase(base);

    // Log for debugging
    console.log("[ORKIO] API Configuration:", {
      isReady: ready,
      apiBase: base,
      runtimeConfig: (globalThis as any).__ORKIO_API_BASE__,
      buildTimeConfig: import.meta.env.VITE_ORKIO_API_BASE,
    });
  }, []);

  if (!isReady) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-8">
            <div className="flex gap-4">
              <AlertCircle className="w-8 h-8 text-red-500 flex-shrink-0" />
              <div>
                <h1 className="text-lg font-bold text-red-400 mb-2">
                  Erro de Configuração
                </h1>
                <p className="text-red-300 text-sm mb-4">
                  A variável de ambiente <code className="bg-red-500/20 px-2 py-1 rounded">ORKIO_API_BASE</code> não está configurada.
                </p>
                <div className="bg-slate-900 rounded p-3 text-xs text-slate-300 font-mono">
                  <p>No Railway, defina:</p>
                  <p className="text-yellow-400 mt-2">
                    ORKIO_API_BASE=https://seu-backend.up.railway.app
                  </p>
                </div>
                <p className="text-red-300 text-xs mt-4">
                  Após configurar, recarregue a página.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
