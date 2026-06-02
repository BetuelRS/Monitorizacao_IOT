# AGENTS.md — Monitorização IoT do Charco

## Quick start
```bash
python run.py COM8   # COM port from Arduino IDE → Tools → Port
```
Dashboard at http://127.0.0.1:5000. Close Arduino IDE first (it locks the serial port).

## Architecture
```
Arduino (JSON via Serial @ 9600) → serial_reader.py → SQLite (data/sensors.db) → Flask (port 5000) → frontend (SPA, Chart.js)
```

No build step. Flask serves frontend/ as static files.

## Key constraints

### Pin assignments (Arduino)
- **HC-SR04** = D6(Trig) / D8(Echo) — NEVER D13 (onboard LED + interference causes Arduino to become unrecognized)
- **DHT11** = D5 | **MQ-135** = A2 + D2 | **GP2Y10** = D7(LED) + A3(OUT) | **LM35** = A5 | **Soil** = A4 | **PIR** = D3

### Serial JSON format (v4)
Arduino sends compact keys: `t`(temp), `h`(humidity), `gas`, `gas_d`, `lux`, `uv`, `pir`, `soil`, `dust`, `wl`(water level), `wt`(water temp), `do`(dht_ok), `so`(soil_ok), `do2`(dust_ok), `wto`(water_temp_ok). See `database.py:insert_reading()` for the mapping to DB columns.

### Dust sensor (GP2Y10)
- `LED LOW` = ON during reading (280µs), HIGH = OFF after. Critical: was inverted before fix.
- Formula: `0.17 * voltage - 0.1`. Values in mg/m³ — very small (0.0–0.15 typical).
- Frontend `formatCardVal` must use `toFixed(3)` for `card === 'dust'`, NOT `toFixed(1)` (would show 0.0).
- In `getHealth`, the condition `value === 0 && includes('dust_density')` flags zero as warning — but only activates when `info.card === 'uv' ? 'uv_analog' : ''`, which never matches for dust (card='dust'). Zero dust is a valid clean-air reading.

### Water level (HC-SR04)
- Returns -1 on no echo (30ms timeout = ~5m max). PulseIn with explicit timeout.
- DB stores negative values; frontend treats `< 0` as "sensor not detected".

### LM35 (water temp)
- **Must be waterproofed** before submerging: thermally conductive epoxy, heat-shrink (expose tip), or straw + hot glue.
- Formula: `raw * (5.0/1024.0) * 100.0`. Connected to A5.

### Health flags (Arduino → DB)
- `do`, `so`, `do2`, `wto` sent as 0/1 integers. `database.py` uses `data.get('do', 1)` with default 1 (OK) for backward compat. `app.py` checks `latest['dust_ok'] == 0` (note: column is `dust_ok`, Arduino key is `do2`).

### Database
- Auto-created at `data/sensors.db`. Schema with `ALTER TABLE ADD COLUMN` for migration safety (old rows may have NULL for newer columns).
- Arduino keys mapped to long column names in `database.py:insert_reading()`.

### Frontend quirks
- `getHealth` for dust: when `value === 0`, the condition includes `dust_density` in the array but the `.includes()` expression for card='dust' evaluates to `['uv_analog', 'dust_density'].includes('')` which is false. Only affects `card === 'uv'` sensors. This is intentional — zero dust is not a warning.
- Dust chart: `dust_density * 100` plotted on gas chart secondary y-axis.

### Dependencies
```
pip install flask pyserial flask-cors
```
Listed in `backend/requirements.txt`.

## What NOT to do
- Don't move HC-SR04 to D13 — causes Arduino to become unrecognized by PC.
- Don't submerge LM35 without waterproofing.
- Don't change Arduino JSON field names without updating `database.py:insert_reading()` column mapping.
- Don't simplify dust formatting — needs 3 decimal places.

## Tests/CI
None. This is a hobby prototype with no test, lint, or typecheck infrastructure.
