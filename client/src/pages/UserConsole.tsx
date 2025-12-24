import React, { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { LogOut, Send, Upload } from "lucide-react";

export default function UserConsole() {
  const [, navigate] = useLocation();
  const { user, logout } = useAuth();
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Array<{ id: string; text: string }>>([]);
  const [file, setFile] = useState<File | null>(null);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setMessages([
      ...messages,
      {
        id: Date.now().toString(),
        text: message,
      },
    ]);
    setMessage("");
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = () => {
    if (!file) return;
    // Placeholder: upload logic would go here
    alert(`Upload placeholder: ${file.name}`);
    setFile(null);
  };

  const isApproved = user?.status === "approved";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="bg-slate-800/50 border-b border-slate-700 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">ORKIO</h1>
            <p className="text-sm text-slate-400">Console do Usuário</p>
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
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* User Info Card */}
        <Card className="bg-slate-800 border-slate-700 mb-6">
          <div className="p-6">
            <h2 className="text-lg font-semibold text-white mb-4">
              Informações da Conta
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              <div>
                <p className="text-sm text-slate-400">Status</p>
                <div className="flex items-center gap-2">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      isApproved ? "bg-green-500" : "bg-yellow-500"
                    }`}
                  />
                  <p className="text-white font-medium capitalize">
                    {user?.status || "pending"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Chat Section */}
        {isApproved ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chat */}
            <Card className="bg-slate-800 border-slate-700 lg:col-span-2 flex flex-col h-96">
              <div className="p-6 border-b border-slate-700">
                <h3 className="text-lg font-semibold text-white">Chat</h3>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full">
                    <p className="text-slate-500 text-center">
                      Nenhuma mensagem ainda.<br />
                      Comece a conversar!
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className="bg-slate-700 rounded-lg p-3 text-white text-sm"
                    >
                      {msg.text}
                    </div>
                  ))
                )}
              </div>

              <form
                onSubmit={handleSendMessage}
                className="p-4 border-t border-slate-700 flex gap-2"
              >
                <Input
                  type="text"
                  placeholder="Digite uma mensagem..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
                />
                <Button
                  type="submit"
                  disabled={!message.trim()}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </Card>

            {/* Upload */}
            <Card className="bg-slate-800 border-slate-700">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Upload</h3>

                <div className="border-2 border-dashed border-slate-600 rounded-lg p-6 text-center hover:border-slate-500 transition-colors cursor-pointer">
                  <input
                    type="file"
                    onChange={handleFileSelect}
                    className="hidden"
                    id="file-input"
                  />
                  <label htmlFor="file-input" className="cursor-pointer block">
                    <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <p className="text-sm text-slate-400">
                      {file ? file.name : "Clique para selecionar arquivo"}
                    </p>
                  </label>
                </div>

                <Button
                  onClick={handleUpload}
                  disabled={!file}
                  className="w-full mt-4 bg-blue-600 hover:bg-blue-700"
                >
                  Enviar
                </Button>
              </div>
            </Card>
          </div>
        ) : (
          <Card className="bg-yellow-500/10 border border-yellow-500/20">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-yellow-400 mb-2">
                Aguardando Aprovação
              </h3>
              <p className="text-yellow-300">
                Sua conta está pendente de aprovação pelo administrador. Você
                poderá acessar o chat e upload após a aprovação.
              </p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
