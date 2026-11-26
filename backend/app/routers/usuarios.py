from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import select

from app import modelos
from app.banco import Sessao
from app.schemas.usuario import NovoAluno, Usuario
from app.seguranca import hash_senha, professor_logado

router = APIRouter(prefix="/usuarios", tags=["Usuários"], dependencies=[Depends(professor_logado)])


@router.get("/alunos")
def listar_alunos(sessao: Sessao) -> list[Usuario]:
    return sessao.exec(select(modelos.Usuario).where(modelos.Usuario.papel == "aluno").order_by(modelos.Usuario.nome)).all()


@router.post("/alunos", status_code=status.HTTP_201_CREATED)
def cadastrar_aluno(novo: NovoAluno, sessao: Sessao) -> Usuario:
    if sessao.exec(select(modelos.Usuario).where(modelos.Usuario.usuario == novo.usuario)).first():
        raise HTTPException(status.HTTP_409_CONFLICT, "Já existe alguém com esse usuário. Escolha outro.")

    aluno = modelos.Usuario(nome=novo.nome, usuario=novo.usuario, papel="aluno", senha_hash=hash_senha.hash(novo.senha))
    sessao.add(aluno)
    sessao.commit()
    sessao.refresh(aluno)
    return aluno
