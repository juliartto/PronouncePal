import type { NovoAlunoInput, Usuario } from "@/types";
import { requisitar } from "./api";

export async function listarAlunos(token: string): Promise<Usuario[]> {
  return requisitar<Usuario[]>("/usuarios/alunos", { token });
}

export async function cadastrarAluno(dados: NovoAlunoInput, token: string): Promise<Usuario> {
  return requisitar<Usuario>("/usuarios/alunos", { metodo: "POST", token, corpo: dados });
}
