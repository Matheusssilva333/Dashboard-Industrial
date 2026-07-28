"""
Motor de regras de alerta.

Avalia cada leitura contra os limites cadastrados do vaso (PMTA, temperatura
de projeto, vibração) e produz um Alerta quando um limiar é cruzado. Mantém
um pequeno estado por vaso para não repetir o mesmo alerta a cada ciclo
(debounce), similar ao que um sistema supervisório real faz.
"""
from __future__ import annotations

from datetime import datetime

from .models import VasoPressao, LeituraTelemetria, Alerta, StatusOperacional


class MotorDeAlertas:
    def __init__(self):
        self._ultima_severidade: dict[str, StatusOperacional] = {}

    def avaliar(self, vaso: VasoPressao, leitura: LeituraTelemetria) -> Alerta | None:
        severidade_anterior = self._ultima_severidade.get(vaso.id, StatusOperacional.NORMAL)
        self._ultima_severidade[vaso.id] = leitura.status

        # Só gera um novo registro de alerta quando a severidade piora ou
        # quando permanece crítica (para manter o log vivo em uma condição
        # crítica prolongada), evitando spam de linhas idênticas.
        if leitura.status == StatusOperacional.NORMAL:
            return None
        if leitura.status == severidade_anterior and leitura.status != StatusOperacional.CRITICO:
            return None

        if leitura.pressao_kgf_cm2 >= vaso.pmta_kgf_cm2:
            mensagem = (
                f"Pressão em {leitura.pressao_kgf_cm2} kgf/cm² atingiu/ultrapassou "
                f"a PMTA ({vaso.pmta_kgf_cm2} kgf/cm²) — atuação da válvula de alívio esperada."
            )
            valor, limite = leitura.pressao_kgf_cm2, vaso.pmta_kgf_cm2
        elif leitura.status == StatusOperacional.ATENCAO and leitura.pressao_kgf_cm2 >= vaso.pmta_kgf_cm2 * 0.9:
            mensagem = (
                f"Pressão em {leitura.pressao_kgf_cm2} kgf/cm² já em 90% da PMTA "
                f"({vaso.pmta_kgf_cm2} kgf/cm²)."
            )
            valor, limite = leitura.pressao_kgf_cm2, vaso.pmta_kgf_cm2 * 0.9
        elif leitura.vibracao_mm_s >= 7.5:
            mensagem = f"Vibração elevada: {leitura.vibracao_mm_s} mm/s (limite 7.5 mm/s)."
            valor, limite = leitura.vibracao_mm_s, 7.5
        else:
            mensagem = (
                f"Temperatura em {leitura.temperatura_c}°C acima da temperatura de "
                f"projeto ({vaso.temp_projeto_c}°C)."
            )
            valor, limite = leitura.temperatura_c, vaso.temp_projeto_c

        return Alerta(
            id=None,
            vaso_id=vaso.id,
            vaso_tag=vaso.tag,
            timestamp=datetime.now().isoformat(timespec="seconds"),
            severidade=leitura.status,
            mensagem=mensagem,
            valor=valor,
            limite=limite,
        )
