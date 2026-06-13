import random
import logging
from dataclasses import dataclass, field
from datetime import datetime
from typing import Dict, Any

# Configuração de Logging para padrão industrial
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - [TELEMETRY] - %(message)s'
)
logger = logging.getLogger(__name__)

@dataclass
class TelemetryData:
    """Representa o snapshot de telemetria de um veículo."""
    vehicle_id: str
    timestamp: str
    engine_temp: float  # Celsius
    oil_pressure: float # PSI
    rpm: int
    fuel_level: float   # Porcentagem
    vibration_level: float # G-Force
    status: str

    def to_dict(self) -> Dict[str, Any]:
        return self.__dict__

class TelemetryGenerator:
    """
    Gerador de telemetria com estado. 
    Simula flutuações físicas reais (Drift) em vez de valores puramente aleatórios.
    """
    
    def __init__(self, vehicle_id: str):
        self.vehicle_id = vehicle_id
        # Estado inicial (Setpoints normais)
        self.current_temp = 85.0
        self.current_pressure = 55.0
        self.current_rpm = 2200
        self.current_fuel = 100.0
        self.current_vibration = 0.02
        
    def _apply_drift(self, current_val: float, drift_range: float, min_val: float, max_val: float) -> float:
        """Simula a inércia física: o próximo valor é próximo do anterior."""
        change = random.uniform(-drift_range, drift_range)
        new_val = current_val + change
        return max(min(new_val, max_val), min_val)

    def generate_snapshot(self) -> TelemetryData:
        """Gera um novo conjunto de métricas baseado no estado anterior."""
        
        # Simulação de comportamento térmico e mecânico
        self.current_temp = self._apply_drift(self.current_temp, 0.5, 75.0, 105.0)
        self.current_pressure = self._apply_drift(self.current_pressure, 1.2, 30.0, 70.0)
        self.current_rpm = int(self._apply_drift(self.current_rpm, 50, 800, 4500))
        self.current_fuel = max(0, self.current_fuel - random.uniform(0.001, 0.01))
        self.current_vibration = self._apply_drift(self.current_vibration, 0.005, 0.01, 0.15)

        # Lógica de Status Simples
        status = "OPERATIONAL"
        if self.current_temp > 100 or self.current_pressure < 35:
            status = "CRITICAL_ALERT"
        elif self.current_temp > 95:
            status = "WARNING"

        return TelemetryData(
            vehicle_id=self.vehicle_id,
            timestamp=datetime.now().isoformat(),
            engine_temp=round(self.current_temp, 2),
            oil_pressure=round(self.current_pressure, 2),
            rpm=self.current_rpm,
            fuel_level=round(self.current_fuel, 2),
            vibration_level=round(self.current_vibration, 3),
            status=status
        )

if __name__ == "__main__":
    # Exemplo de uso isolado do módulo
    sim = TelemetryGenerator("VOLVO-FH-123")
    for _ in range(5):
        data = sim.generate_snapshot()
        logger.info(f"Leitura capturada: {data}")
