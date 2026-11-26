"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Regua from "@/components/decor/Regua";
import TituloPagina from "@/components/layout/TituloPagina";
import FormularioNovaHistoria from "@/components/professor/FormularioNovaHistoria";
import PainelAlunos from "@/components/professor/PainelAlunos";
import PainelDesempenho from "@/components/professor/PainelDesempenho";
import { useAuth } from "@/contexts/AuthContext";

type AbaProfessor = "nova-historia" | "desempenho" | "alunos";

const ABAS: { id: AbaProfessor; rotulo: string }[] = [
  { id: "nova-historia", rotulo: "Submeter Nova História" },
  { id: "desempenho", rotulo: "Desempenho dos Alunos" },
  { id: "alunos", rotulo: "Alunos" },
];

export default function PaginaProfessor() {
  const { usuario } = useAuth();
  const router = useRouter();
  const [abaAtiva, setAbaAtiva] = useState<AbaProfessor>("nova-historia");

  useEffect(() => {
    if (usuario && usuario.papel !== "professor") {
      router.replace("/inicio");
    }
  }, [usuario, router]);

  if (usuario?.papel !== "professor") {
    return null;
  }

  return (
    <>
      <div className="relative mt-6">
        <TituloPagina
          titulo="Área do Professor"
          subtitulo="Cadastre histórias e alunos e acompanhe o progresso de leitura da turma"
        />
        <Regua className="absolute -top-6 right-6 hidden w-48 rotate-3 sm:block" />
      </div>

      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Seções da área do professor">
        {ABAS.map((aba) => (
          <button
            key={aba.id}
            type="button"
            role="tab"
            aria-selected={abaAtiva === aba.id}
            onClick={() => setAbaAtiva(aba.id)}
            className={`rounded-lg border-2 px-5 py-2.5 font-giz text-xl transition ${
              abaAtiva === aba.id
                ? "border-lousa bg-lousa text-giz shadow-sm"
                : "border-lousa/30 bg-papel text-lousa hover:border-lousa"
            }`}
          >
            {aba.rotulo}
          </button>
        ))}
      </div>

      {abaAtiva === "nova-historia" && <FormularioNovaHistoria />}
      {abaAtiva === "desempenho" && <PainelDesempenho />}
      {abaAtiva === "alunos" && <PainelAlunos />}
    </>
  );
}

