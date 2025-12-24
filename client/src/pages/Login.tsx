import React, { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { AlertCircle, Loader2 } from "lucide-react";

export default function Login() {
  const [, navigate] = useLocation();
  const { login, isAuthenticated, user, loading, error } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/app");
      }
    }
  }, [isAuthenticated, user, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setIsLoading(true);

    try {
      // Try user login first
      await login(email, password, "user");
    } catch (err) {
      // If user login fails, try admin login
      try {
        await login(email, password, "admin");
      } catch (adminErr) {
        const message =
          adminErr instanceof Error
            ? adminErr.message
            : "Email ou senha inválidos";
        setLocalError(message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const displayError = localError || error;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-white mb-2">ORKIO</h1>
          <p className="text-slate-400">Plataforma de Inteligência Colaborativa</p>
        </div>

        <Card className="bg-slate-800 border-slate-700 shadow-2xl">
          <div className="p-8">
            <h2 className="text-2xl font-bold text-white mb-6">Entrar</h2>

            {displayError && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-400">{displayError}</p>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Email
                </label>
                <Input
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading || loading}
                  className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Senha
                </label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading || loading}
                  className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
                  required
                />
              </div>

              <Button
                type="submit"
                disabled={isLoading || loading || !email || !password}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 mt-6"
              >
                {isLoading || loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Entrando...
                  </>
                ) : (
                  "Entrar"
                )}
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-slate-700">
              <p className="text-sm text-slate-400 text-center">
                Credenciais de demonstração:
              </p>
              <div className="mt-3 space-y-2 text-xs text-slate-500">
                <p>
                  <span className="text-slate-400">Usuário:</span> user@orkio.com
                </p>
                <p>
                  <span className="text-slate-400">Admin:</span> admin@orkio.com
                </p>
                <p>
                  <span className="text-slate-400">Senha:</span> password123
                </p>
              </div>
            </div>
          </div>
        </Card>

        <p className="text-center text-slate-400 text-sm mt-6">
          Ephphatha 777 • South Summit Demo
        </p>
      </div>
    </div>
  );
}
