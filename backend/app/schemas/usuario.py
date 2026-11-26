from typing import Literal

from pydantic import BaseModel, Field, field_validator

from app.schemas.base import ModeloBase

Papel = Literal["aluno", "professor"]


class Usuario(ModeloBase):
    id: int
    nome: str
    usuario: str
    papel: Papel


class NovoAluno(ModeloBase):
    nome: str = Field(min_length=1, max_length=60)
    usuario: str = Field(pattern=r"^[a-z0-9._]{3,20}$")
    senha: str = Field(min_length=6, max_length=72)

    # Aceita "Bia.Souza" e guarda "bia.souza", igual ao login, que ignora maiúsculas
    @field_validator("usuario", mode="before")
    @classmethod
    def minusculas(cls, valor: str) -> str:
        return valor.strip().lower()


# Fica em snake_case porque é o formato que o botão "Authorize" do /docs espera
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    usuario: Usuario
