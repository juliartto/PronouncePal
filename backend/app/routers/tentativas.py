from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import select

from app import modelos
from app.banco import Sessao
from app.routers.historias import buscar_historia
from app.schemas.tentativa import NovaTentativa, Tentativa
from app.seguranca import aluno_logado, professor_logado

router = APIRouter(prefix="/tentativas", tags=["Tentativas"])


def para_resposta(tentativa: modelos.Tentativa) -> Tentativa:
    return Tentativa(
        id=tentativa.id,
        historia_id=tentativa.historia_id,
        resultados=tentativa.resultados,
        aluno_login=tentativa.aluno.usuario,
        aluno_nome=tentativa.aluno.nome,
        historia_titulo=tentativa.historia.titulo,
        nivel=tentativa.historia.nivel,
        nota_geral=tentativa.nota_geral,
        data=tentativa.data.strftime("%d/%m/%Y"),
    )


@router.get("", dependencies=[Depends(professor_logado)])
def listar_tentativas(sessao: Sessao) -> list[Tentativa]:
    tentativas = sessao.exec(select(modelos.Tentativa).order_by(modelos.Tentativa.id.desc())).all()
    return [para_resposta(t) for t in tentativas]


@router.post("", status_code=status.HTTP_201_CREATED)
def registrar_tentativa(
    nova: NovaTentativa, sessao: Sessao, aluno: Annotated[modelos.Usuario, Depends(aluno_logado)]
) -> Tentativa:
    historia = buscar_historia(sessao, nova.historia_id)

    ids_frases = {frase.id for frase in historia.frases}
    if any(resultado.frase_id not in ids_frases for resultado in nova.resultados):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "Há resultados de frases que não são desta história.")

    tentativa = modelos.Tentativa(
        aluno=aluno,
        historia=historia,
        nota_geral=round(sum(r.nota for r in nova.resultados) / len(nova.resultados)),
        resultados=[
            modelos.ResultadoFrase(
                frase_id=r.frase_id,
                nota=r.nota,
                dica=r.dica,
                palavras=[p.model_dump() for p in r.palavras],
            )
            for r in nova.resultados
        ],
    )
    sessao.add(tentativa)
    sessao.commit()
    sessao.refresh(tentativa)
    return para_resposta(tentativa)
