from typing import Annotated

from fastapi import Depends
from sqlmodel import Session, create_engine

from app.config import settings

# O Neon e o Render dão o endereço como postgresql://, mas o driver instalado é o psycopg 3
url = settings.database_url.replace("postgresql://", "postgresql+psycopg://", 1)
argumentos = {"check_same_thread": False} if url.startswith("sqlite") else {}

engine = create_engine(url, connect_args=argumentos, pool_pre_ping=True)


def abrir_sessao():
    with Session(engine) as sessao:
        yield sessao


Sessao = Annotated[Session, Depends(abrir_sessao)]
