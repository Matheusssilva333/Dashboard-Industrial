"""
Sistema de Monitoramento de Vasos de Pressão — API principal.

- REST: cadastro dos vasos, histórico e alertas.
- WebSocket (/ws/live): stream em tempo real das leituras simuladas.

Para rodar:
    uvicorn app.main:app --reload --port 8000
"""
from __future__ import annotations

import asyncio
import json
import logging
from pathlib import Path

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware

from . import database
from .seed import carregar_frota
from .simulator import SimuladorVaso
from .alerts import MotorDeAlertas

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger("vaso-monitor")

app = FastAPI(title="Sistema de Monitoramento de Vasos de Pressão")
app.add_middleware(
    CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"]
)

FROTA = {v.id: v for v in carregar_frota()}
SIMULADORES = {vid: SimuladorVaso(v) for vid, v in FROTA.items()}
MOTOR_ALERTAS = MotorDeAlertas()

CLIENTES_WS: set[WebSocket] = set()
INTERVALO_SEGUNDOS = 2.0

STATIC_DIR = Path(__file__).parent / "static"


@app.on_event("startup")
async def iniciar():
    database.inicializar_banco()
    asyncio.create_task(loop_simulacao())
    logger.info("Sistema de Monitoramento de Vasos de Pressão iniciado com %d vasos.", len(FROTA))


async def loop_simulacao():
    """Gera leituras periodicamente, persiste, avalia alertas e transmite
    via WebSocket para todos os clientes conectados."""
    while True:
        pacote = []
        for vaso_id, simulador in SIMULADORES.items():
            leitura = simulador.gerar_leitura()
            database.salvar_leitura(leitura)

            alerta = MOTOR_ALERTAS.avaliar(simulador.vaso, leitura)
            alerta_dict = None
            if alerta is not None:
                alerta.id = database.salvar_alerta(alerta)
                alerta_dict = alerta.to_dict()
                logger.warning("ALERTA [%s] %s: %s", alerta.severidade.value, alerta.vaso_tag, alerta.mensagem)

            pacote.append({"leitura": leitura.to_dict(), "alerta": alerta_dict})

        mensagem = json.dumps({"tipo": "atualizacao", "dados": pacote})
        desconectados = []
        for ws in CLIENTES_WS:
            try:
                await ws.send_text(mensagem)
            except Exception:
                desconectados.append(ws)
        for ws in desconectados:
            CLIENTES_WS.discard(ws)

        await asyncio.sleep(INTERVALO_SEGUNDOS)


# ---------------------------------------------------------------- REST API

@app.get("/api/vasos")
def listar_vasos():
    return [v.to_dict() for v in FROTA.values()]


@app.get("/api/vasos/{vaso_id}")
def detalhe_vaso(vaso_id: str):
    vaso = FROTA.get(vaso_id)
    if not vaso:
        return {"erro": "vaso não encontrado"}
    return vaso.to_dict()


@app.get("/api/vasos/{vaso_id}/historico")
def historico(vaso_id: str, limite: int = 200):
    return database.historico_vaso(vaso_id, limite)


@app.get("/api/alertas")
def alertas(limite: int = 100, apenas_nao_reconhecidos: bool = False):
    return database.listar_alertas(limite, apenas_nao_reconhecidos)


@app.post("/api/alertas/{alerta_id}/reconhecer")
def reconhecer(alerta_id: int):
    ok = database.reconhecer_alerta(alerta_id)
    return {"ok": ok}


@app.get("/api/status")
def status_sistema():
    return {
        "vasos_monitorados": len(FROTA),
        "clientes_conectados": len(CLIENTES_WS),
        "intervalo_amostragem_s": INTERVALO_SEGUNDOS,
    }


# ---------------------------------------------------------------- WebSocket

@app.websocket("/ws/live")
async def ws_live(websocket: WebSocket):
    await websocket.accept()
    CLIENTES_WS.add(websocket)
    logger.info("Cliente WebSocket conectado (%d ativos).", len(CLIENTES_WS))
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        CLIENTES_WS.discard(websocket)
        logger.info("Cliente WebSocket desconectado (%d ativos).", len(CLIENTES_WS))


# ---------------------------------------------------------------- Frontend

app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


@app.get("/")
def index():
    return FileResponse(STATIC_DIR / "index.html")
