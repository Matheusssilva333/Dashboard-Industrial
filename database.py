"""
Camada de persistência (SQLite) do sistema de monitoramento.

Guarda o histórico de leituras (para os gráficos de tendência) e o log de
alertas (para rastreabilidade — importante em um contexto NR-13, onde
qualquer desvio de pressão precisa ficar registrado).
"""
from __future__ import annotations

import sqlite3
from contextlib import contextmanager
from pathlib import Path
from typing import Iterator

from .models import LeituraTelemetria, Alerta, StatusOperacional

DB_PATH = Path(__file__).parent / "monitoramento.db"


def inicializar_banco() -> None:
    with _conectar() as con:
        con.execute("""
            CREATE TABLE IF NOT EXISTS leituras (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                vaso_id TEXT NOT NULL,
                timestamp TEXT NOT NULL,
                pressao_kgf_cm2 REAL NOT NULL,
                temperatura_c REAL NOT NULL,
                nivel_pct REAL NOT NULL,
                vibracao_mm_s REAL NOT NULL,
                valvula_alivio_aberta INTEGER NOT NULL,
                status TEXT NOT NULL
            )
        """)
        con.execute("""
            CREATE TABLE IF NOT EXISTS alertas (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                vaso_id TEXT NOT NULL,
                vaso_tag TEXT NOT NULL,
                timestamp TEXT NOT NULL,
                severidade TEXT NOT NULL,
                mensagem TEXT NOT NULL,
                valor REAL NOT NULL,
                limite REAL NOT NULL,
                reconhecido INTEGER NOT NULL DEFAULT 0
            )
        """)
        con.execute("CREATE INDEX IF NOT EXISTS idx_leituras_vaso ON leituras(vaso_id, timestamp)")
        con.commit()


@contextmanager
def _conectar() -> Iterator[sqlite3.Connection]:
    con = sqlite3.connect(DB_PATH)
    con.row_factory = sqlite3.Row
    try:
        yield con
    finally:
        con.close()


def salvar_leitura(leitura: LeituraTelemetria) -> None:
    with _conectar() as con:
        con.execute(
            """INSERT INTO leituras
               (vaso_id, timestamp, pressao_kgf_cm2, temperatura_c, nivel_pct,
                vibracao_mm_s, valvula_alivio_aberta, status)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                leitura.vaso_id, leitura.timestamp, leitura.pressao_kgf_cm2,
                leitura.temperatura_c, leitura.nivel_pct, leitura.vibracao_mm_s,
                int(leitura.valvula_alivio_aberta), leitura.status.value,
            ),
        )
        con.commit()


def historico_vaso(vaso_id: str, limite: int = 200) -> list[dict]:
    with _conectar() as con:
        cur = con.execute(
            """SELECT * FROM leituras WHERE vaso_id = ?
               ORDER BY id DESC LIMIT ?""",
            (vaso_id, limite),
        )
        linhas = [dict(r) for r in cur.fetchall()]
        return list(reversed(linhas))


def salvar_alerta(alerta: Alerta) -> int:
    with _conectar() as con:
        cur = con.execute(
            """INSERT INTO alertas
               (vaso_id, vaso_tag, timestamp, severidade, mensagem, valor, limite, reconhecido)
               VALUES (?, ?, ?, ?, ?, ?, ?, 0)""",
            (
                alerta.vaso_id, alerta.vaso_tag, alerta.timestamp,
                alerta.severidade.value, alerta.mensagem, alerta.valor, alerta.limite,
            ),
        )
        con.commit()
        return cur.lastrowid


def listar_alertas(limite: int = 100, apenas_nao_reconhecidos: bool = False) -> list[dict]:
    query = "SELECT * FROM alertas"
    if apenas_nao_reconhecidos:
        query += " WHERE reconhecido = 0"
    query += " ORDER BY id DESC LIMIT ?"
    with _conectar() as con:
        cur = con.execute(query, (limite,))
        return [dict(r) for r in cur.fetchall()]


def reconhecer_alerta(alerta_id: int) -> bool:
    with _conectar() as con:
        cur = con.execute("UPDATE alertas SET reconhecido = 1 WHERE id = ?", (alerta_id,))
        con.commit()
        return cur.rowcount > 0
