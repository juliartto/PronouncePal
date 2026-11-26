"use client";

import { useEffect, useState } from "react";
import Alerta from "@/components/ui/Alerta";
import Botao from "@/components/ui/Botao";
import Campo, { classesInput } from "@/components/ui/Campo";
import EstadoVazio from "@/components/ui/EstadoVazio";
import { useAuth } from "@/contexts/AuthContext";
import { cadastrarAluno, listarAlunos } from "@/services/usuarios";
import type { Usuario } from "@/types";

interface ErrosFormulario {
  nome?: string;
  usuario?: string;
  senha?: string;
}

export default function PainelAlunos() {
  const { token } = useAuth();

  const [alunos, setAlunos] = useState<Usuario[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erroLista, setErroLista] = useState<string | null>(null);

  const [nome, setNome] = useState("");
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [erros, setErros] = useState<ErrosFormulario>({});
  const [erroEnvio, setErroEnvio] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [cadastrado, setCadastrado] = useState<Usuario | null>(null);

  useEffect(() => {
    listarAlunos(token)
      .then(setAlunos)
      .catch((erro) => setErroLista(erro instanceof Error ? erro.message : "Erro ao carregar os alunos."))
      .finally(() => setCarregando(false));
  }, [token]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setCadastrado(null);
    setErroEnvio(null);

    const login = usuario.trim().toLowerCase();
    const novosErros: ErrosFormulario = {};
    if (!nome.trim()) novosErros.nome = "Informe o nome do aluno.";
    if (!/^[a-z0-9._]{3,20}$/.test(login)) {
      novosErros.usuario = "Use de 3 a 20 letras sem acento, números, ponto ou _ (sem espaços).";
    }
    if (senha.length < 6) novosErros.senha = "A senha precisa ter pelo menos 6 caracteres.";
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) return;

    setEnviando(true);
    try {
      const aluno = await cadastrarAluno({ nome: nome.trim(), usuario: login, senha }, token);
      setAlunos((atual) => [...atual, aluno].sort((a, b) => a.nome.localeCompare(b.nome)));
      setCadastrado(aluno);
      setNome("");
      setUsuario("");
      setSenha("");
    } catch (erro) {
      setErroEnvio(erro instanceof Error ? erro.message : "Erro ao cadastrar o aluno.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-xl border-2 border-madeira/30 bg-papel p-6 shadow-md">
        <div className="mb-6 border-b border-linha pb-4">
          <h2 className="font-giz text-3xl text-lousa">Cadastrar aluno</h2>
          <p className="text-sm text-texto-suave">Crie a conta e passe o usuário e a senha para o aluno entrar no sistema.</p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          {cadastrado && (
            <Alerta tipo="sucesso">
              Conta de <strong>{cadastrado.nome}</strong> criada. Usuário para entrar: <strong>{cadastrado.usuario}</strong>
            </Alerta>
          )}
          {erroEnvio && <Alerta tipo="erro">{erroEnvio}</Alerta>}

          <Campo id="nome-aluno" rotulo="Nome do aluno" erro={erros.nome}>
            <input
              id="nome-aluno"
              type="text"
              placeholder="Ex.: Bia Souza"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              aria-invalid={!!erros.nome}
              className={classesInput(!!erros.nome)}
            />
          </Campo>

          <Campo id="usuario-aluno" rotulo="Usuário" erro={erros.usuario}>
            <input
              id="usuario-aluno"
              type="text"
              placeholder="Ex.: bia.souza"
              autoComplete="off"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              aria-invalid={!!erros.usuario}
              className={classesInput(!!erros.usuario)}
            />
          </Campo>

          <Campo id="senha-aluno" rotulo="Senha" erro={erros.senha}>
            <input
              id="senha-aluno"
              type="text"
              placeholder="Pelo menos 6 caracteres"
              autoComplete="off"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              aria-invalid={!!erros.senha}
              className={classesInput(!!erros.senha)}
            />
          </Campo>

          <Botao type="submit" carregando={enviando} className="self-end">
            Cadastrar aluno
          </Botao>
        </form>
      </section>

      <section className="rounded-xl border-2 border-madeira/30 bg-papel p-6 shadow-md">
        <h2 className="mb-4 border-b border-linha pb-4 font-giz text-3xl text-lousa">Alunos da turma</h2>

        {carregando ? (
          <p className="text-center font-giz text-2xl text-lousa">Carregando alunos...</p>
        ) : erroLista ? (
          <Alerta tipo="erro">{erroLista}</Alerta>
        ) : alunos.length === 0 ? (
          <EstadoVazio>Nenhum aluno cadastrado ainda.</EstadoVazio>
        ) : (
          <ul className="flex flex-col gap-2">
            {alunos.map((aluno) => (
              <li key={aluno.id} className="flex items-center justify-between rounded-lg border border-linha bg-white px-4 py-2">
                <span className="font-bold text-tinta">{aluno.nome}</span>
                <span className="text-sm text-texto-suave">{aluno.usuario}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
