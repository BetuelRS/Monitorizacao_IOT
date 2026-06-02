import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from flask import Flask, jsonify, send_from_directory, request
from flask_cors import CORS
from database import init_db, get_latest, get_history, get_connection

app = Flask(__name__, static_folder=os.path.join(os.path.dirname(__file__), '..', 'frontend'))
CORS(app)

FRONTEND_DIR = os.path.join(os.path.dirname(__file__), '..', 'frontend')

@app.route('/')
def index():
    return send_from_directory(FRONTEND_DIR, 'index.html')

@app.route('/api/latest')
def api_latest():
    data = get_latest()
    if data:
        data['timestamp'] = str(data['timestamp'])
        return jsonify(data)
    return jsonify({'error': 'No data yet'}), 404

@app.route('/api/history')
def api_history():
    limit = request.args.get('limit', 100, type=int)
    data = get_history(limit)
    for row in data:
        row['timestamp'] = str(row['timestamp'])
    return jsonify(data)

@app.route('/api/health')
def api_health():
    latest = get_latest()
    if not latest:
        return jsonify({'status': 'no_data', 'sensors': {}, 'total_readings': 0})

    conn = get_connection()
    count = conn.execute('SELECT COUNT(*) FROM sensor_data').fetchone()[0]
    conn.close()

    sensors = {
        'temperature': {
            'value': latest['temperature'], 'unit': '°C',
            'ok': not (latest['temperature'] is None or (latest['dht_ok'] is not None and latest['dht_ok'] == 0))
        },
        'humidity': {
            'value': latest['humidity'], 'unit': '%',
            'ok': not (latest['humidity'] is None or (latest['dht_ok'] is not None and latest['dht_ok'] == 0))
        },
        'gas_analog': {'value': latest['gas_analog'], 'unit': '', 'ok': latest['gas_analog'] is not None},
        'light_analog': {'value': latest['light_analog'], 'unit': '', 'ok': latest['light_analog'] is not None},
        'uv_analog': {'value': latest['uv_analog'], 'unit': '', 'ok': latest['uv_analog'] is not None},
        'motion': {'value': latest['motion'], 'unit': '', 'ok': latest['motion'] is not None},
        'soil_moisture': {
            'value': latest['soil_moisture'], 'unit': '',
            'ok': not (latest['soil_moisture'] is None or (latest['soil_ok'] is not None and latest['soil_ok'] == 0))
        },
        'dust_density': {
            'value': latest['dust_density'], 'unit': 'mg/m³',
            'ok': not (latest['dust_density'] is None or (latest.get('dust_ok') is not None and latest['dust_ok'] == 0))
        },
        'water_level': {
            'value': latest['water_level'], 'unit': 'cm',
            'ok': latest['water_level'] is not None and latest['water_level'] >= 0
        },
        'water_temp': {
            'value': latest['water_temp'], 'unit': '°C',
            'ok': not (latest['water_temp'] is None or (latest.get('water_temp_ok') is not None and latest['water_temp_ok'] == 0))
        }
    }

    return jsonify({
        'status': 'ok',
        'total_readings': count,
        'last_timestamp': str(latest['timestamp']),
        'sensors': sensors
    })

if __name__ == '__main__':
    init_db()
    print("Servidor web a correr em http://127.0.0.1:5000")
    app.run(host='0.0.0.0', port=5000, debug=True)
