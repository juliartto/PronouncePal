from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.dados import popular_banco
from app.routers import auth, avaliacoes, historias, tentativas, usuarios


@asynccontextmanager
async def ciclo_de_vida(app: FastAPI):
    popular_banco()
    yield


app = FastAPI(title="API PronouncePal", lifespan=ciclo_de_vida)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(historias.router)
app.include_router(tentativas.router)
app.include_router(avaliacoes.router)
app.include_router(usuarios.router)


@app.get("/health")
def health():
    return {"status": "ok"}
