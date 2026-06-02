import serial
import time
import sys

port = sys.argv[1] if len(sys.argv) > 1 else 'COM11'
print(f"A tentar abrir {port} a 9600 baud...")

try:
    ser = serial.Serial(port, 9600, timeout=2)
    time.sleep(2)
    ser.reset_input_buffer()
    print("Conectado! Mostrando dados em bruto (prima Ctrl+C para parir):")
    print("-" * 60)

    for i in range(30):
        raw = ser.readline()
        if raw:
            print(f"[{i}] RAW: {raw}")
            try:
                decoded = raw.decode('utf-8').strip()
                print(f"    DECODED: {decoded}")
                import json
                data = json.loads(decoded)
                print(f"    JSON OK: {len(data)} campos")
            except json.JSONDecodeError as e:
                print(f"    JSON ERROR: {e}")
            except Exception as e:
                print(f"    ERROR: {e}")
        else:
            print(f"[{i}] Timeout - nenhum dado recebido")
        time.sleep(0.1)

    ser.close()
    print("-" * 60)
    print("Diagnóstico concluído.")
except serial.SerialException as e:
    print(f"ERRO: {e}")
    print("Possíveis causas:")
    print("  1. Arduino IDE está aberto (fechar primeiro)")
    print("  2. Porta COM errada")
    print("  3. Arduino desligado")
