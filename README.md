# PronouncePal

Sistema web para alunos da educação básica praticarem a oralidade em inglês. O professor cadastra pequenas histórias, o aluno ouve a leitura, grava a própria voz lendo as frases e recebe um feedback de pronúncia gerado por IA.

Trabalho final da disciplina de Desenvolvimento de Aplicações Web (UTFPR).

**Site:** https://pronounce-pal.vercel.app

**API:** https://pronouncepal.onrender.com/docs

## O problema

As aulas de inglês têm pouco tempo para a prática da fala. Com turmas grandes e poucos recursos, é difícil cada aluno ler em voz alta e receber uma correção individual. O PronouncePal oferece essa prática fora da sala de aula, com correção imediata.

## Funcionalidades

**Aluno**
- Ver as histórias disponíveis, com busca por título e filtro por nível
- Ouvir a leitura da história e de cada frase
- Gravar a leitura de uma frase e enviar para correção
- Ver a nota, as palavras pronunciadas de forma incorreta e uma dica

**Professor**
- Cadastrar alunos, que recebem do professor o usuário e a senha
- Cadastrar uma história, que é dividida em frases automaticamente
- Escolher quais frases os alunos vão praticar
- Acompanhar o desempenho dos alunos (notas e palavras com mais erro)

## Uso de IA

A gravação do aluno é enviada para a API, que usa o serviço de avaliação de pronúncia do **Azure Speech** para comparar o áudio com o texto da frase. O serviço devolve uma nota geral e uma nota por palavra, e o sistema mostra ao aluno onde ele errou. O áudio não é armazenado: ele é usado só na correção e depois descartado.

## Tecnologias

| Parte | Tecnologias |
|---|---|
| Frontend | Next.js, TypeScript, Tailwind CSS |
| Backend | Python, FastAPI |
| Banco de dados | SQLModel (SQLite local, PostgreSQL em produção) |
| Autenticação | JWT |
| IA | Azure Speech (Pronunciation Assessment) |

## Estrutura do repositório

```
frontend/   site em Next.js
backend/    API em FastAPI
docs/       documentação do sistema e manual do usuário
```

## Como rodar

### Pré-requisitos

- Node.js 20 ou superior
- Python 3.12 ou superior

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
# source .venv/bin/activate   # Linux/macOS
pip install -r requirements.txt
cp .env.example .env
fastapi dev app/main.py
```

A API fica em http://localhost:8000 e a documentação em http://localhost:8000/docs.

Variáveis do `backend/.env`:

| Variável | Descrição |
|---|---|
| `CORS_ORIGINS` | Endereços do frontend que podem acessar a API, separados por vírgula |
| `AZURE_SPEECH_KEY` | Chave do recurso Speech do Azure |
| `AZURE_SPEECH_REGION` | Região do recurso Speech (ex.: `eastus`) |
| `JWT_SECRET` | Chave secreta usada para assinar e validar os tokens JWT. Gere uma com `python -c "import secrets; print(secrets.token_hex(32))"` |
| `DATABASE_URL` | Endereço do banco. Localmente pode ser o arquivo SQLite `sqlite:///pronouncepal.db`; em produção, o endereço do PostgreSQL |

Sem a chave do Azure, a API funciona, mas a rota de avaliação responde 503. Sem o `JWT_SECRET`, a API não inicia.

Na primeira vez que a API sobe, ela cria as tabelas e cadastra as histórias e os usuários de teste (senha `1234`): `ana` e `pedro` (alunos), `carla` e `marcos` (professores).

Rotas:

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| POST | `/auth/login` | Livre | Recebe usuário e senha e devolve o token JWT |
| GET | `/historias` | Livre | Lista as histórias |
| GET | `/historias/{id}` | Livre | Uma história com as frases |
| POST | `/historias` | Professor | Cadastra uma história |
| POST | `/historias/{id}/frases/{id}/avaliacao` | Logado | Avalia a pronúncia de uma frase (áudio WAV, 16 kHz, 16 bits, mono, até 30 s) |
| GET | `/tentativas` | Professor | Lista as práticas registradas |
| POST | `/tentativas` | Aluno | Registra uma prática |
| GET | `/usuarios/alunos` | Professor | Lista os alunos |
| POST | `/usuarios/alunos` | Professor | Cadastra um aluno (nome, usuário e senha de pelo menos 6 caracteres; responde 409 se o usuário já existir) |

As rotas protegidas recebem o token no cabeçalho `Authorization: Bearer <token>`. No `/docs`, o botão **Authorize** faz o login e envia o token nas rotas.

Banco de dados (tabelas definidas com SQLModel em `backend/app/modelos.py`):

| Tabela | Guarda | Relações |
|---|---|---|
| `usuarios` | nome, login, papel e hash da senha | |
| `historias` | título e nível | autor → `usuarios` |
| `frases` | texto e se deve ser praticada | → `historias` |
| `tentativas` | nota geral e data de uma prática | aluno → `usuarios`, → `historias` |
| `resultados_frases` | nota, dica e palavras avaliadas de cada frase | → `tentativas`, → `frases` |

Em produção, o banco é um PostgreSQL no [Neon](https://neon.tech), porque o disco do Render gratuito é apagado a cada reinício.

Para publicar no Render, crie um Web Service com:

- Root Directory: `backend`
- Build Command: `pip install -r requirements.txt`
- Start Command: `fastapi run app/main.py --port $PORT`
- As variáveis de ambiente acima, com `CORS_ORIGINS` incluindo o endereço do site na Vercel e `DATABASE_URL` com o endereço do banco no Neon

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

O site fica em http://localhost:3000.

Variável do `frontend/.env` (e nas Environment Variables da Vercel em produção):

| Variável | Descrição |
|---|---|
| `NEXT_PUBLIC_API_URL` | Endereço da API (local: `http://localhost:8000`; produção: URL do serviço no Render) |

Para gerar a versão estática (pasta `frontend/out/`):

```bash
npm run build
```
