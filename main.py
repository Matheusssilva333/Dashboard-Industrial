import time
import logging
from src.telemetry import TelemetryGenerator

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def main():
    logger.info("Iniciando Sistema de Monitoramento Industrial...")
    
    # Instanciando geradores para uma pequena frota
    frota = [
        TelemetryGenerator("VOLVO-FH-01"),
        TelemetryGenerator("SCANIA-R450-02"),
        TelemetryGenerator("MB-ACCELO-03")
    ]

    try:
        while True:
            for veiculo_sim in frota:
                snapshot = veiculo_sim.generate_snapshot()
                
                # Aqui no futuro enviaremos para uma API ou Banco de Dados
                if snapshot.status != "OPERATIONAL":
                    logger.warning(f"ALERTA DETECTADO: {snapshot}")
                else:
                    logger.info(f"Status OK - {snapshot.vehicle_id}: Temp {snapshot.engine_temp}°C")
            
            time.sleep(3) # Intervalo entre coletas
    except KeyboardInterrupt:
        logger.info("Encerrando simulador de telemetria...")

if __name__ == "__main__":
    main()
