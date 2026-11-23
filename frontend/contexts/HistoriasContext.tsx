"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { historiasService } from "@/services/historias";
import { tentativasService } from "@/services/tentativas";
import type { Historia, NovaHistoriaInput, ResultadoFrase, TentativaPratica } from "@/types";

interface HistoriasContextValor {
  historias: Historia[];
  carregandoHistorias: boolean;
  erroHistorias: string | null;
  recarregarHistorias: () => Promise<void>;
  buscarPorId: (id: number) => Historia | undefined;
  adicionarHistoria: (dados: NovaHistoriaInput) => Promise<Historia>;
  tentativas: TentativaPratica[];
  carregandoTentativas: boolean;
  erroTentativas: string | null;
  carregarTentativas: () => Promise<void>;
  registrarTentativa: (dados: { historiaId: number; resultados: ResultadoFrase[] }) => Promise<TentativaPratica>;
}

const HistoriasContext = createContext<HistoriasContextValor | null>(null);

export function HistoriasProvider({ children }: { children: React.ReactNode }) {
  const { token } = useAuth();

  const [historias, setHistorias] = useState<Historia[]>([]);
  const [carregandoHistorias, setCarregandoHistorias] = useState(true);
  const [erroHistorias, setErroHistorias] = useState<string | null>(null);

  const [tentativas, setTentativas] = useState<TentativaPratica[]>([]);
  const [carregandoTentativas, setCarregandoTentativas] = useState(true);
  const [erroTentativas, setErroTentativas] = useState<string | null>(null);

  const buscarHistorias = useCallback(
    () =>
      historiasService
        .listar()
        .then(setHistorias)
        .catch((erro) => setErroHistorias(erro instanceof Error ? erro.message : "Erro ao carregar histórias."))
        .finally(() => setCarregandoHistorias(false)),
    [],
  );

  useEffect(() => {
    buscarHistorias();
  }, [buscarHistorias]);

  async function recarregarHistorias() {
    setCarregandoHistorias(true);
    setErroHistorias(null);
    await buscarHistorias();
  }

  const carregarTentativas = useCallback(async () => {
    if (!token) return;
    setCarregandoTentativas(true);
    setErroTentativas(null);
    try {
      const lista = await tentativasService.listar(token);
      setTentativas(lista);
    } catch (erro) {
      setErroTentativas(erro instanceof Error ? erro.message : "Erro ao carregar tentativas.");
    } finally {
      setCarregandoTentativas(false);
    }
  }, [token]);

  function buscarPorId(id: number): Historia | undefined {
    return historias.find((h) => h.id === id);
  }

  async function adicionarHistoria(dados: NovaHistoriaInput): Promise<Historia> {
    const nova = await historiasService.criar(dados, token);
    setHistorias((atual) => [...atual, nova]);
    return nova;
  }

  async function registrarTentativa(dados: {
    historiaId: number;
    resultados: ResultadoFrase[];
  }): Promise<TentativaPratica> {
    const nova = await tentativasService.registrar(dados, token);
    setTentativas((atual) => [nova, ...atual]);
    return nova;
  }

  return (
    <HistoriasContext.Provider
      value={{
        historias,
        carregandoHistorias,
        erroHistorias,
        recarregarHistorias,
        buscarPorId,
        adicionarHistoria,
        tentativas,
        carregandoTentativas,
        erroTentativas,
        carregarTentativas,
        registrarTentativa,
      }}
    >
      {children}
    </HistoriasContext.Provider>
  );
}

export function useHistorias() {
  const contexto = useContext(HistoriasContext);
  if (!contexto) throw new Error("useHistorias deve ser usado dentro de HistoriasProvider");
  return contexto;
}
