"""
Simulador de telemetria para vasos de pressão.

Baseado na ideia original do repositório Dashboard-Industrial (drift físico
em vez de ruído puramente aleatório), mas com grandezas e limites de um
vaso de pressão industrial: pressão (kgf/cm²), temperatura (°C), nível (%)
e vibração (mm/s), avaliados sempre contra a PMTA/PO cadastrada do vaso.
"""
from __future__ import annotations

import random
from datetime import datetime

from .models import VasoPressao, LeituraTelemetria, StatusOperacional


def _drift(atual: float, faixa: float, minimo: float, maximo: float) -> float:
    """Aplica uma pequena variação em torno do valor atual (inércia física)."""
    variacao = random.uniform(-faixa, faixa)
    novo = atual + variacao
    return max(min(novo, maximo), minimo)


class SimuladorVaso:
    """Mantém o estado de um vaso e gera leituras sucessivas realistas."""

    def __init__(self, vaso: VasoPressao):
        self.vaso = vaso
        self.pressao = vaso.po_kgf_cm2
        self.temperatura = vaso.temp_projeto_c * 0.55
        self.nivel = 50.0
        self.vibracao = 1.2
        # Cada vaso tem uma pequena tendência própria, para o painel não
        # parecer todo sincronizado (mais realista em campo).
        self._tendencia_pressao = random.uniform(-0.05, 0.08)
        self._ciclos_para_evento = random.randint(40, 140)
        self._contador = 0

    def _talvez_disparar_evento(self):
        """De tempos em tempos simula uma perturbação de processo (para
        exercitar os alertas), representando algo como uma obstrução de
        linha ou atuação de válvula de controle a montante."""
        self._contador += 1
        if self._contador >= self._ciclos_para_evento:
            self._contador = 0
            self._ciclos_para_evento = random.randint(60, 180)
            if random.random() < 0.5:
                self.pressao += random.uniform(2.5, 5.5)
            else:
                self.temperatura += random.uniform(8, 18)

    def gerar_leitura(self) -> LeituraTelemetria:
        self._talvez_disparar_evento()

        pmta = self.vaso.pmta_kgf_cm2
        po = self.vaso.po_kgf_cm2

        # Pressão tende a voltar para PO (regulação de processo), com deriva.
        alvo = po + self._tendencia_pressao * 10
        self.pressao += (alvo - self.pressao) * 0.05
        self.pressao = _drift(self.pressao, pmta * 0.02, po * 0.5, pmta * 1.15)

        self.temperatura = _drift(
            self.temperatura, self.vaso.temp_projeto_c * 0.015,
            self.vaso.temp_projeto_c * 0.3, self.vaso.temp_projeto_c * 1.1
        )
        self.nivel = _drift(self.nivel, 1.5, 5.0, 95.0)
        self.vibracao = _drift(self.vibracao, 0.15, 0.2, 9.0)

        valvula_aberta = self.pressao >= pmta

        status = StatusOperacional.NORMAL
        if self.pressao >= pmta or self.vibracao >= 7.5:
            status = StatusOperacional.CRITICO
        elif self.pressao >= pmta * 0.9 or self.temperatura >= self.vaso.temp_projeto_c:
            status = StatusOperacional.ATENCAO

        return LeituraTelemetria(
            vaso_id=self.vaso.id,
            timestamp=datetime.now().isoformat(timespec="seconds"),
            pressao_kgf_cm2=round(self.pressao, 2),
            temperatura_c=round(self.temperatura, 1),
            nivel_pct=round(self.nivel, 1),
            vibracao_mm_s=round(self.vibracao, 2),
            valvula_alivio_aberta=valvula_aberta,
            status=status,
        )
