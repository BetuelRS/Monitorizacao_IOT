import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import serial as ser_mod
import serial.tools.list_ports
import json
import time
from database import init_db, insert_reading

def main(port='COM3', baud=9600):
    init_db()
    print(f"Conectando à porta {port} a {baud} baud...")

    try:
        ser = ser_mod.Serial(port, baud, timeout=2)
        time.sleep(2)
        ser.reset_input_buffer()
        print("Conectado! A ler dados do Arduino...")
    except ser_mod.SerialException as e:
        print(f"Erro ao abrir porta {port}: {e}")
        print("Portas disponíveis:")
        for p in ser_mod.tools.list_ports.comports():
            print(f"  {p.device} - {p.description}")
        sys.exit(1)

    while True:
        try:
            line = ser.readline().decode('utf-8').strip()
            if not line:
                continue
            data = json.loads(line)
            insert_reading(data)
            wl = data.get('wl')
            wt = data.get('wt')
            wl_str = f" NivelAgua:{wl}cm" if wl is not None else ""
            wt_str = f" TempAgua:{wt}C" if wt is not None else ""
            print(f"[{time.strftime('%H:%M:%S')}] Ar:{data.get('t')}C/{data.get('h')}% Gas:{data.get('gas')} Luz:{data.get('lux')} UV:{data.get('uv')} Mov:{data.get('pir')}{wl_str}{wt_str}")
        except json.JSONDecodeError:
            pass
        except KeyboardInterrupt:
            print("\nEncerrando...")
            ser.close()
            break
        except Exception as e:
            print(f"Erro: {e}")

if __name__ == '__main__':
    port = sys.argv[1] if len(sys.argv) > 1 else 'COM3'
    main(port)
