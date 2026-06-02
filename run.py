import subprocess
import sys
import os
import time
import threading

backend_dir = os.path.join(os.path.dirname(__file__), 'backend')

def run_serial_reader():
    port = sys.argv[1] if len(sys.argv) > 1 else 'COM3'
    subprocess.run([sys.executable, os.path.join(backend_dir, 'serial_reader.py'), port])

def run_flask():
    subprocess.run([sys.executable, os.path.join(backend_dir, 'app.py')])

if __name__ == '__main__':
    print("A iniciar Monitorização Ambiental IoT...")
    print("A abrir servidor web em http://127.0.0.1:5000")
    print("(Prima Ctrl+C para parar)")

    flask_thread = threading.Thread(target=run_flask, daemon=True)
    flask_thread.start()

    time.sleep(1)
    run_serial_reader()
