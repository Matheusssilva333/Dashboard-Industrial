"""
Modelos de domínio do sistema de monitoramento de vasos de pressão.

Os campos seguem a nomenclatura usual da NR-13 (Norma Regulamentadora 13 -
Caldeiras, Vasos de Pressão e Tubulações) para que o sistema converse na
mesma linguagem usada em campo/oficina.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, date
from enum import Enum
from typing import Optional


class CategoriaNR13(str, Enum):
    """Categoria de risco do vaso conforme classificação da NR-13 (Anexo I)."""
    I = "I"
    II = "II"
    III = "III"
    IV = "IV"
    V = "V"


class StatusOperacional(str, Enum):
    NORMAL = "NORMAL"
    ATENCAO = "ATENCAO"
    CRITICO = "CRITICO"
    PARADO = "PARADO"


@dataclass
class VasoPressao:
    """Cadastro (ficha técnica) de um vaso de pressão monitorado."""
    id: str
    tag: str                       # TAG de identificação (ex: V-1201)
    nome: str                      # Descrição / nome do equipamento
    unidade: str                   # Unidade / área (ex: UT2, UGAV)
    fluido: str                    # Fluido de processo
    categoria: CategoriaNR13
    pmta_kgf_cm2: float             # Pressão Máxima de Trabalho Admissível
    po_kgf_cm2: float               # Pressão de Operação normal
    temp_projeto_c: float           # Temperatura de projeto (°C)
    volume_m3: float                # Volume geométrico do vaso
    data_ultima_inspecao: date      # Última inspeção de segurança (NR-13)
    data_proxima_inspecao: date     # Próxima inspeção obrigatória
    possui_valvula_seguranca: bool = True
    prontuario_ok: bool = True       # Prontuário do vaso (NR-13, item 13.4) em dia

    def dias_para_inspecao(self) -> int:
        return (self.data_proxima_inspecao - date.today()).days

    def to_dict(self) -> dict:
        d = self.__dict__.copy()
        d["categoria"] = self.categoria.value
        d["data_ultima_inspecao"] = self.data_ultima_inspecao.isoformat()
        d["data_proxima_inspecao"] = self.data_proxima_inspecao.isoformat()
        d["dias_para_inspecao"] = self.dias_para_inspecao()
        return d


@dataclass
class LeituraTelemetria:
    """Snapshot de telemetria de um vaso em um instante."""
    vaso_id: str
    timestamp: str
    pressao_kgf_cm2: float
    temperatura_c: float
    nivel_pct: float
    vibracao_mm_s: float
    valvula_alivio_aberta: bool
    status: StatusOperacional

    def to_dict(self) -> dict:
        d = self.__dict__.copy()
        d["status"] = self.status.value
        return d


@dataclass
class Alerta:
    id: Optional[int]
    vaso_id: str
    vaso_tag: str
    timestamp: str
    severidade: StatusOperacional
    mensagem: str
    valor: float
    limite: float
    reconhecido: bool = False

    def to_dict(self) -> dict:
        d = self.__dict__.copy()
        d["severidade"] = self.severidade.value
        return d
