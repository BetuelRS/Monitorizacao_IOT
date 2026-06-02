import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), '..', 'data', 'sensors.db')

def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_connection()
    conn.execute('''
        CREATE TABLE IF NOT EXISTS sensor_data (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            temperature REAL,
            humidity REAL,
            gas_analog INTEGER,
            gas_digital INTEGER,
            light_analog INTEGER,
            uv_analog INTEGER,
            motion INTEGER,
            soil_moisture INTEGER,
            dust_density REAL,
            dht_ok INTEGER DEFAULT 1,
            soil_ok INTEGER DEFAULT 1,
            dust_ok INTEGER DEFAULT 1,
            water_level REAL,
            water_temp REAL,
            water_temp_ok INTEGER DEFAULT 1
        )
    ''')
    conn.execute('''
        CREATE INDEX IF NOT EXISTS idx_timestamp
        ON sensor_data(timestamp)
    ''')
    for col in ['dht_ok', 'soil_ok', 'dust_ok', 'water_level', 'water_temp', 'water_temp_ok']:
        try:
            conn.execute(f'ALTER TABLE sensor_data ADD COLUMN {col} INTEGER DEFAULT 1')
        except sqlite3.OperationalError:
            pass
    conn.commit()
    conn.close()

def insert_reading(data):
    conn = get_connection()
    conn.execute('''
        INSERT INTO sensor_data
        (temperature, humidity, gas_analog, gas_digital, light_analog, uv_analog, motion, soil_moisture, dust_density, dht_ok, soil_ok, dust_ok, water_level, water_temp, water_temp_ok)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (
        data.get('t'),
        data.get('h'),
        data.get('gas'),
        data.get('gas_d'),
        data.get('lux'),
        data.get('uv'),
        data.get('pir'),
        data.get('soil'),
        data.get('dust'),
        data.get('do', 1),
        data.get('so', 1),
        data.get('do2', 1),
        data.get('wl'),
        data.get('wt'),
        data.get('wto', 1)
    ))
    conn.commit()
    conn.close()

def get_latest():
    conn = get_connection()
    row = conn.execute('SELECT * FROM sensor_data ORDER BY id DESC LIMIT 1').fetchone()
    conn.close()
    return dict(row) if row else None

def get_history(limit=100):
    conn = get_connection()
    rows = conn.execute(
        'SELECT * FROM sensor_data ORDER BY id DESC LIMIT ?', (limit,)
    ).fetchall()
    conn.close()
    return [dict(r) for r in reversed(rows)]
