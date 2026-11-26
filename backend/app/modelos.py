from datetime import date

from sqlmodel import JSON, Column, Field, Relationship, SQLModel


class Usuario(SQLModel, table=True):
    __tablename__ = "usuarios"

    id: int | None = Field(default=None, primary_key=True)
    nome: str
    usuario: str = Field(unique=True, index=True)
    papel: str
    senha_hash: str

    historias: list["Historia"] = Relationship(back_populates="autor")
    tentativas: list["Tentativa"] = Relationship(back_populates="aluno")


class Historia(SQLModel, table=True):
    __tablename__ = "historias"

    id: int | None = Field(default=None, primary_key=True)
    titulo: str
    nivel: str
    autor_id: int = Field(foreign_key="usuarios.id")

    autor: Usuario = Relationship(back_populates="historias")
    frases: list["Frase"] = Relationship(back_populates="historia", sa_relationship_kwargs={"order_by": "Frase.id"})


class Frase(SQLModel, table=True):
    __tablename__ = "frases"

    id: int | None = Field(default=None, primary_key=True)
    historia_id: int = Field(foreign_key="historias.id")
    texto: str
    praticar: bool

    historia: Historia = Relationship(back_populates="frases")


class Tentativa(SQLModel, table=True):
    __tablename__ = "tentativas"

    id: int | None = Field(default=None, primary_key=True)
    aluno_id: int = Field(foreign_key="usuarios.id")
    historia_id: int = Field(foreign_key="historias.id")
    nota_geral: int
    data: date = Field(default_factory=date.today)

    aluno: Usuario = Relationship(back_populates="tentativas")
    historia: Historia = Relationship()
    resultados: list["ResultadoFrase"] = Relationship(back_populates="tentativa")


class ResultadoFrase(SQLModel, table=True):
    __tablename__ = "resultados_frases"

    id: int | None = Field(default=None, primary_key=True)
    tentativa_id: int = Field(foreign_key="tentativas.id")
    frase_id: int = Field(foreign_key="frases.id")
    nota: int
    dica: str
    # Lista de {"palavra", "correta"}, sempre lida junto com o resultado
    palavras: list[dict] = Field(sa_column=Column(JSON))

    tentativa: Tentativa = Relationship(back_populates="resultados")
