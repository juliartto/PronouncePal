from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import select

from app import modelos
from app.banco import Sessao
from app.schemas.historia import Historia, NovaHistoria
from app.seguranca import professor_logado

router = APIRouter(prefix="/historias", tags=["Histórias"])


def buscar_historia(sessao: Sessao, historia_id: int) -> modelos.Historia:
    historia = sessao.get(modelos.Historia, historia_id)
    if historia is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "História não encontrada.")
    return historia


def para_resposta(historia: modelos.Historia) -> Historia:
    return Historia(
        id=historia.id,
        titulo=historia.titulo,
        nivel=historia.nivel,
        autor=historia.autor.nome,
        frases=historia.frases,
    )


@router.get("")
def listar_historias(sessao: Sessao) -> list[Historia]:
    historias = sessao.exec(select(modelos.Historia).order_by(modelos.Historia.id)).all()
    return [para_resposta(h) for h in historias]


@router.get("/{historia_id}")
def obter_historia(historia_id: int, sessao: Sessao) -> Historia:
    return para_resposta(buscar_historia(sessao, historia_id))


@router.post("", status_code=status.HTTP_201_CREATED)
def criar_historia(
    nova: NovaHistoria, sessao: Sessao, professor: Annotated[modelos.Usuario, Depends(professor_logado)]
) -> Historia:
    historia = modelos.Historia(
        titulo=nova.titulo,
        nivel=nova.nivel,
        autor=professor,
        frases=[modelos.Frase(texto=f.texto, praticar=f.praticar) for f in nova.frases],
    )
    sessao.add(historia)
    sessao.commit()
    sessao.refresh(historia)
    return para_resposta(historia)
