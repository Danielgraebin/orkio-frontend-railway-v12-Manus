import React, { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { apiClient } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { LogOut, RefreshCw, Check, X, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  status: "approved" | "pending" | "rejected";
}

export default function AdminConsole() {
  const [, navigate] = useLocation();
  const { user, logout } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [openaiKey, setOpenaiKey] = useState("");
  const [savingKey, setSavingKey] = useState(false);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const response = await apiClient.fetch<{ users: User[] }>(
        "/api/admin/users"
      );
      setUsers(response.users || []);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Erro ao carregar usuários"
      );
    } finally {
      setLoading(false);
    }
  };

  const approveUser = async (userId: string) => {
    try {
      await apiClient.fetch(`/api/admin/users/${userId}/approve`, {
        method: "POST",
      });
      toast.success("Usuário aprovado!");
      await loadUsers();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Erro ao aprovar usuário"
      );
    }
  };

  const rejectUser = async (userId: string) => {
    try {
      await apiClient.fetch(`/api/admin/users/${userId}/reject`, {
        method: "POST",
      });
      toast.success("Usuário rejeitado!");
      await loadUsers();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Erro ao rejeitar usuário"
      );
    }
  };

  const saveOpenaiKey = async () => {
    if (!openaiKey.trim()) {
      toast.error("Digite uma chave válida");
      return;
    }

    setSavingKey(true);
    try {
      await apiClient.fetch("/api/admin/openai-key", {
        method: "POST",
        body: JSON.stringify({ apiKey: openaiKey }),
      });
      toast.success("Chave OpenAI salva com sucesso!");
      setOpenaiKey("");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Erro ao salvar chave"
      );
    } finally {
      setSavingKey(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="bg-slate-800/50 border-b border-slate-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">ORKIO</h1>
            <p className="text-sm text-slate-400">Console do Administrador</p>
          </div>
          <Button
            onClick={handleLogout}
            variant="outline"
            className="text-red-400 border-red-500/30 hover:bg-red-500/10"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sair
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Admin Info Card */}
        <Card className="bg-slate-800 border-slate-700 mb-6">
          <div className="p-6">
            <h2 className="text-lg font-semibold text-white mb-4">
              Informações do Admin
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-slate-400">Email</p>
                <p className="text-white font-medium">{user?.email}</p>
              </div>
              <div>
                <p className="text-sm text-slate-400">Nome</p>
                <p className="text-white font-medium">{user?.name || "—"}</p>
              </div>
              <div>
                <p className="text-sm text-slate-400">Função</p>
                <p className="text-white font-medium capitalize">{user?.role}</p>
              </div>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Users List */}
          <div className="lg:col-span-2">
            <Card className="bg-slate-800 border-slate-700">
              <div className="p-6 border-b border-slate-700 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">
                  Usuários ({users.length})
                </h3>
                <Button
                  onClick={loadUsers}
                  disabled={loading}
                  size="sm"
                  variant="outline"
                  className="text-slate-300 border-slate-600"
                >
                  <RefreshCw
                    className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
                  />
                </Button>
              </div>

              <div className="divide-y divide-slate-700">
                {loading ? (
                  <div className="p-6 flex items-center justify-center">
                    <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                  </div>
                ) : users.length === 0 ? (
                  <div className="p-6 text-center text-slate-400">
                    Nenhum usuário cadastrado
                  </div>
                ) : (
                  users.map((u) => (
                    <div key={u.id} className="p-4 hover:bg-slate-700/50 transition-colors">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-white">{u.email}</p>
                          <p className="text-sm text-slate-400">{u.name}</p>
                          <div className="flex gap-2 mt-2">
                            <span className="inline-block px-2 py-1 rounded text-xs font-medium bg-slate-700 text-slate-300 capitalize">
                              {u.role}
                            </span>
                            <span
                              className={`inline-block px-2 py-1 rounded text-xs font-medium capitalize ${
                                u.status === "approved"
                                  ? "bg-green-500/20 text-green-400"
                                  : u.status === "pending"
                                  ? "bg-yellow-500/20 text-yellow-400"
                                  : "bg-red-500/20 text-red-400"
                              }`}
                            >
                              {u.status}
                            </span>
                          </div>
                        </div>

                        {u.role === "user" && u.status === "pending" && (
                          <div className="flex gap-2">
                            <Button
                              onClick={() => approveUser(u.id)}
                              size="sm"
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <Check className="w-4 h-4" />
                            </Button>
                            <Button
                              onClick={() => rejectUser(u.id)}
                              size="sm"
                              variant="outline"
                              className="text-red-400 border-red-500/30"
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>

          {/* OpenAI Key */}
          <Card className="bg-slate-800 border-slate-700">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-white mb-4">
                Configuração OpenAI
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    API Key
                  </label>
                  <Input
                    type="password"
                    placeholder="sk-..."
                    value={openaiKey}
                    onChange={(e) => setOpenaiKey(e.target.value)}
                    disabled={savingKey}
                    className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
                  />
                </div>

                <Button
                  onClick={saveOpenaiKey}
                  disabled={savingKey || !openaiKey.trim()}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  {savingKey ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    "Salvar Chave"
                  )}
                </Button>

                <p className="text-xs text-slate-400">
                  A chave será armazenada com segurança no servidor.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
