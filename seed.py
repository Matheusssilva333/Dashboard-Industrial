"""
Cadastro inicial (seed) da frota de vasos de pressão monitorados.

Representa um cenário plausível de unidade de processo (parada / turnaround),
com vasos típicos: separadores, torres, permutadores e vasos de refluxo.
"""
from datetime import date, timedelta
from .models import VasoPressao, CategoriaNR13


def carregar_frota() -> list[VasoPressao]:
    hoje = date.today()
    return [
        VasoPressao(
            id="V-1201",
            tag="V-1201",
            nome="Vaso Separador de Carga",
            unidade="UT2",
            fluido="Gás de processo",
            categoria=CategoriaNR13.II,
            pmta_kgf_cm2=18.5,
            po_kgf_cm2=14.0,
            temp_projeto_c=120.0,
            volume_m3=12.4,
            data_ultima_inspecao=hoje - timedelta(days=420),
            data_proxima_inspecao=hoje + timedelta(days=160),
        ),
        VasoPressao(
            id="T-2102",
            tag="T-2102",
            nome="Torre Fracionadora",
            unidade="UT2",
            fluido="Hidrocarboneto leve",
            categoria=CategoriaNR13.I,
            pmta_kgf_cm2=22.0,
            po_kgf_cm2=17.5,
            temp_projeto_c=280.0,
            volume_m3=48.0,
            data_ultima_inspecao=hoje - timedelta(days=900),
            data_proxima_inspecao=hoje + timedelta(days=25),
        ),
        VasoPressao(
            id="P-3305",
            tag="P-3305",
            nome="Permutador Casco/Tubo",
            unidade="UT2",
            fluido="Óleo térmico",
            categoria=CategoriaNR13.III,
            pmta_kgf_cm2=12.0,
            po_kgf_cm2=9.0,
            temp_projeto_c=180.0,
            volume_m3=6.2,
            data_ultima_inspecao=hoje - timedelta(days=200),
            data_proxima_inspecao=hoje + timedelta(days=380),
        ),
        VasoPressao(
            id="V-1450",
            tag="V-1450",
            nome="Vaso de Refluxo",
            unidade="UT2",
            fluido="Nafta",
            categoria=CategoriaNR13.II,
            pmta_kgf_cm2=16.0,
            po_kgf_cm2=13.2,
            temp_projeto_c=95.0,
            volume_m3=9.8,
            data_ultima_inspecao=hoje - timedelta(days=60),
            data_proxima_inspecao=hoje + timedelta(days=520),
        ),
        VasoPressao(
            id="V-0980",
            tag="V-0980",
            nome="Vaso Pulmão de Ar de Instrumentos",
            unidade="UGAV",
            fluido="Ar comprimido",
            categoria=CategoriaNR13.V,
            pmta_kgf_cm2=10.5,
            po_kgf_cm2=7.5,
            temp_projeto_c=60.0,
            volume_m3=3.1,
            data_ultima_inspecao=hoje - timedelta(days=1000),
            data_proxima_inspecao=hoje + timedelta(days=10),
        ),
    ]
