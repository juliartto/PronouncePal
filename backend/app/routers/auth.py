from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlmodel import select

from app import modelos
from app.banco import Sessao
from app.schemas.usuario import Token, Usuario
from app.seguranca import criar_token, hash_senha

router = APIRouter(prefix="/auth", tags=["Autenticação"])


@router.post("/login")
def login(formulario: Annotated[OAuth2PasswordRequestForm, Depends()], sessao: Sessao) -> Token:
    login = formulario.username.strip().lower()
    usuario = sessao.exec(select(modelos.Usuario).where(modelos.Usuario.usuario == login)).first()
    if usuario is None or not hash_senha.verify(formulario.password, usuario.senha_hash):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Usuário ou senha incorretos.")
    return Token(access_token=criar_token(usuario), usuario=Usuario.model_validate(usuario))
