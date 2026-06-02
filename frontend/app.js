const MAX_POINTS = 50;
let history = [];
let alerts = [];

const SENSOR_NAMES = {
    temperature: { label: 'Temperatura Ar', unit: '°C', card: 'temp', icon: '🌡️', min: -10, max: 60, warnLow: 0, warnHigh: 40 },
    humidity: { label: 'Humidade Ar', unit: '%', card: 'hum', icon: '💧', min: 0, max: 100, warnLow: 10, warnHigh: 90 },
    gas_analog: { label: 'Gás (MQ-135)', unit: '', card: 'gas', icon: '🌫️', min: 0, max: 1023, warnLow: null, warnHigh: 700 },
    light_analog: { label: 'Luz Solar', unit: '', card: 'light', icon: '☀️', min: 0, max: 1023, warnLow: null, warnHigh: null },
    uv_analog: { label: 'Radiação UV', unit: '', card: 'uv', icon: '🕶️', min: 0, max: 1023, warnLow: null, warnHigh: null },
    motion: { label: 'Animais', unit: '', card: 'motion', icon: '🐾', min: 0, max: 1, warnLow: null, warnHigh: null },
    soil_moisture: { label: 'Condutividade Água', unit: '', card: 'soil', icon: '🌊', min: 0, max: 1023, warnLow: null, warnHigh: null },
    dust_density: { label: 'Partículas Ar', unit: 'mg/m³', card: 'dust', icon: '💨', min: 0, max: 0.5, warnLow: null, warnHigh: 0.15 },
    water_level: { label: 'Nível do Charco', unit: 'cm', card: 'water', icon: '📏', min: 0, max: 100, warnLow: 5, warnHigh: null },
    water_temp: { label: 'Temperatura Água', unit: '°C', card: 'watertemp', icon: '🌡️', min: -5, max: 50, warnLow: 4, warnHigh: 35 }
};

const THRESHOLDS = [
    { key: 'temp_high', label: 'Temperatura Ar Alta', field: 'temperature', dir: 'high', value: 35, sev: 'alerta' },
    { key: 'temp_low', label: 'Temperatura Ar Baixa', field: 'temperature', dir: 'low', value: 5, sev: 'alerta' },
    { key: 'wt_high', label: 'Temperatura Água Alta', field: 'water_temp', dir: 'high', value: 30, sev: 'critico' },
    { key: 'wt_low', label: 'Temperatura Água Baixa', field: 'water_temp', dir: 'low', value: 5, sev: 'critico' },
    { key: 'wl_low', label: 'Nível Água Baixo', field: 'water_level', dir: 'high', value: 25, sev: 'critico' },
    { key: 'humidity_high', label: 'Humidade Alta', field: 'humidity', dir: 'high', value: 85, sev: 'alerta' },
    { key: 'gas', label: 'Gás Elevado', field: 'gas_analog', dir: 'high', value: 600, sev: 'critico' },
    { key: 'dust', label: 'Partículas Elevadas', field: 'dust_density', dir: 'high', value: 0.15, sev: 'critico' },
    { key: 'uv', label: 'UV Alto', field: 'uv_analog', dir: 'high', value: 500, sev: 'alerta' },
    { key: 'motion', label: 'Animal Visitante', field: 'motion', dir: 'eq', value: 1, sev: 'info' }
];

let tempChart, humWaterChart, gasChart, lightChart;

function initCharts() {
    const base = {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { labels: { color: '#e0e0e0', boxWidth: 12, padding: 10, font: { size: 10 } } } },
        scales: {
            x: { ticks: { color: '#666', maxTicksLimit: 8, font: { size: 9 } }, grid: { color: 'rgba(255,255,255,0.03)' } },
            y: { ticks: { color: '#666', font: { size: 9 } }, grid: { color: 'rgba(255,255,255,0.05)' }, beginAtZero: true }
        },
        elements: { point: { radius: 2 } }
    };

    tempChart = new Chart(document.getElementById('chartTemps'), {
        type: 'line',
        data: { labels: [], datasets: [
            { label: 'Ar °C', data: [], borderColor: '#ff6b6b', backgroundColor: 'rgba(255,107,107,0.08)', fill: true, tension: 0.3 },
            { label: 'Água °C', data: [], borderColor: '#0984e3', backgroundColor: 'rgba(9,132,227,0.08)', fill: true, tension: 0.3, yAxisID: 'y1' }
        ]},
        options: { ...base, scales: {
            ...base.scales,
            y1: { position: 'right', ticks: { color: '#0984e3', font: { size: 9 } }, grid: { display: false }, beginAtZero: true }
        }}
    });

    humWaterChart = new Chart(document.getElementById('chartHumWater'), {
        type: 'line',
        data: { labels: [], datasets: [
            { label: 'Humidade %', data: [], borderColor: '#4ecdc4', backgroundColor: 'rgba(78,205,196,0.08)', fill: true, tension: 0.3 },
            { label: 'Nível Água cm', data: [], borderColor: '#6c5ce7', backgroundColor: 'rgba(108,92,231,0.08)', fill: true, tension: 0.3, yAxisID: 'y1' }
        ]},
        options: { ...base, scales: {
            ...base.scales,
            y1: { position: 'right', ticks: { color: '#6c5ce7', font: { size: 9 } }, grid: { display: false }, beginAtZero: true }
        }}
    });

    gasChart = new Chart(document.getElementById('chartGasDust'), {
        type: 'line',
        data: { labels: [], datasets: [
            { label: 'Gás', data: [], borderColor: '#ffd93d', backgroundColor: 'rgba(255,217,61,0.08)', fill: true, tension: 0.3 },
            { label: 'Partículas ×100', data: [], borderColor: '#e17055', backgroundColor: 'rgba(225,112,85,0.08)', fill: true, tension: 0.3, yAxisID: 'y1' }
        ]},
        options: { ...base, scales: {
            ...base.scales,
            y1: { position: 'right', ticks: { color: '#e17055', font: { size: 9 } }, grid: { display: false }, beginAtZero: true }
        }}
    });

    lightChart = new Chart(document.getElementById('chartLightUV'), {
        type: 'line',
        data: { labels: [], datasets: [
            { label: 'Luz Solar', data: [], borderColor: '#fdcb6e', backgroundColor: 'rgba(253,203,110,0.08)', fill: true, tension: 0.3 },
            { label: 'UV', data: [], borderColor: '#6c5ce7', backgroundColor: 'rgba(108,92,231,0.08)', fill: true, tension: 0.3, yAxisID: 'y1' }
        ]},
        options: { ...base, scales: {
            ...base.scales,
            y1: { position: 'right', ticks: { color: '#6c5ce7', font: { size: 9 } }, grid: { display: false }, beginAtZero: true }
        }}
    });
}

function getHealth(value, info) {
    if (value === undefined || value === null) return { status: 'error', msg: 'Sem dados' };
    if (info.card === 'motion') return { status: 'ok', msg: value ? 'Visitante!' : 'Nenhum' };
    if (info.card === 'water' && value < 0) return { status: 'error', msg: 'Sensor não detetado' };
    if (info.min !== undefined && info.max !== undefined) {
        if (value === 0 && ['uv_analog', 'dust_density'].includes(info.card === 'uv' ? 'uv_analog' : '') && info.card !== 'water' && info.card !== 'watertemp') {
            return { status: 'warning', msg: `Valor: ${formatVal(value, info)}` };
        }
        if (info.warnHigh !== null && value > info.warnHigh) return { status: 'warning', msg: `Alto: ${formatVal(value, info)}` };
        if (info.warnLow !== null && value < info.warnLow) return { status: 'warning', msg: `Baixo: ${formatVal(value, info)}` };
    }
    return { status: 'ok', msg: 'Normal' };
}

function formatVal(value, info) {
    if (info.card === 'motion') return value ? 'Sim' : 'Não';
    return info.unit ? `${value}${info.unit}` : `${value}`;
}

function formatCardVal(value, info) {
    if (value === undefined || value === null) return '--';
    if (info.card === 'motion') return value ? 'SIM' : 'NÃO';
    if (info.card === 'soil') {
        let pct = ((1023 - value) / (1023 - 300)) * 100;
        return Math.max(0, Math.min(100, pct)).toFixed(0);
    }
    if (typeof value === 'number') return value.toFixed?.(info.card === 'dust' ? 3 : 1) ?? value;
    return value;
}

function buildCards(data) {
    const container = document.getElementById('cards-container');
    const sensors = [
        { key: 'temperature', val: data.temperature, info: SENSOR_NAMES.temperature },
        { key: 'humidity', val: data.humidity, info: SENSOR_NAMES.humidity },
        { key: 'water_temp', val: data.water_temp, info: SENSOR_NAMES.water_temp },
        { key: 'water_level', val: data.water_level, info: SENSOR_NAMES.water_level },
        { key: 'gas_analog', val: data.gas_analog, info: SENSOR_NAMES.gas_analog },
        { key: 'light_analog', val: data.light_analog, info: SENSOR_NAMES.light_analog },
        { key: 'uv_analog', val: data.uv_analog, info: SENSOR_NAMES.uv_analog },
        { key: 'dust_density', val: data.dust_density, info: SENSOR_NAMES.dust_density },
        { key: 'soil_moisture', val: data.soil_moisture, info: SENSOR_NAMES.soil_moisture },
        { key: 'motion', val: data.motion, info: SENSOR_NAMES.motion }
    ];
    container.innerHTML = sensors.map(s => {
        const health = getHealth(s.val, s.info);
        const display = formatCardVal(s.val, s.info);
        const unitLabel = s.info.unit || 'nível';
        return `
            <div class="card ${s.info.card}">
                <div class="sensor-header">
                    <h3>${s.info.icon} ${s.info.label}</h3>
                    <span class="health-indicator ${health.status}"></span>
                </div>
                <p class="value">${display}</p>
                <p class="unit">${unitLabel}</p>
                <p class="sensor-status ${health.status}">${health.msg}</p>
            </div>
        `;
    }).join('');
}

function updateCharts() {
    if (!history.length) return;
    const labels = history.map(d => {
        const t = new Date(d.timestamp + 'Z');
        return t.getHours().toString().padStart(2,'0') + ':' + t.getMinutes().toString().padStart(2,'0');
    });

    tempChart.data.labels = labels;
    tempChart.data.datasets[0].data = history.map(d => d.temperature);
    tempChart.data.datasets[1].data = history.map(d => d.water_temp);
    tempChart.update('none');

    humWaterChart.data.labels = labels;
    humWaterChart.data.datasets[0].data = history.map(d => d.humidity);
    humWaterChart.data.datasets[1].data = history.map(d => d.water_level);
    humWaterChart.update('none');

    gasChart.data.labels = labels;
    gasChart.data.datasets[0].data = history.map(d => d.gas_analog);
    gasChart.data.datasets[1].data = history.map(d => (d.dust_density ?? 0) * 100);
    gasChart.update('none');

    lightChart.data.labels = labels;
    lightChart.data.datasets[0].data = history.map(d => d.light_analog);
    lightChart.data.datasets[1].data = history.map(d => d.uv_analog);
    lightChart.update('none');
}

function checkAlerts(data) {
    const newAlerts = [];
    THRESHOLDS.forEach(t => {
        const val = data[t.field];
        if (val === undefined || val === null) return;
        let triggered = false;
        if (t.dir === 'high' && val > t.value) triggered = true;
        if (t.dir === 'low' && val < t.value) triggered = true;
        if (t.dir === 'eq' && val === t.value) triggered = true;
        if (triggered) {
            const u = t.field === 'temperature' || t.field === 'water_temp' ? '°C' : t.field === 'water_level' ? 'cm' : t.field === 'humidity' ? '%' : t.field === 'dust_density' ? ' mg/m³' : '';
            newAlerts.push({ time: new Date().toLocaleTimeString(), sev: t.sev, msg: `${t.label}: ${val}${u}` });
        }
    });
    if (newAlerts.length) {
        alerts = [...newAlerts, ...alerts].slice(0, 50);
        showAlertBanner(newAlerts[0]);
    } else hideAlertBanner();
    renderAlertLog();
}

function showAlertBanner(alert) {
    const bar = document.getElementById('alerts-bar');
    const banner = document.getElementById('alert-banner');
    bar.style.display = 'block';
    const icon = alert.sev === 'critico' ? '🔴' : alert.sev === 'alerta' ? '🟡' : '🔵';
    banner.className = `alert-banner ${alert.sev === 'critico' ? '' : 'warning'}`;
    banner.innerHTML = `<span class="alert-icon">${icon}</span><span>${alert.msg}</span>`;
}

function hideAlertBanner() {
    const bar = document.getElementById('alerts-bar');
    const hasActive = alerts.some(a => a.sev === 'critico' || a.sev === 'alerta');
    if (!hasActive) bar.style.display = 'none';
}

function renderAlertLog() {
    const container = document.getElementById('alert-log');
    if (!alerts.length) { container.innerHTML = '<p class="empty-state">Nenhum alerta registado ainda.</p>'; return; }
    container.innerHTML = alerts.map(a =>
        `<div class="alert-entry"><span class="time">${a.time}</span><span class="sev ${a.sev}">${a.sev.toUpperCase()}</span><span>${a.msg}</span></div>`
    ).join('');
}

function buildDiagnostics(data) {
    const container = document.getElementById('sensor-diagnostics');
    const sensors = [
        { key: 'temperature', val: data.temperature, info: SENSOR_NAMES.temperature, raw: 'temperature' },
        { key: 'humidity', val: data.humidity, info: SENSOR_NAMES.humidity, raw: 'humidity' },
        { key: 'water_temp', val: data.water_temp, info: SENSOR_NAMES.water_temp, raw: 'water_temp' },
        { key: 'water_level', val: data.water_level, info: SENSOR_NAMES.water_level, raw: 'water_level' },
        { key: 'gas_analog', val: data.gas_analog, info: SENSOR_NAMES.gas_analog, raw: 'gas_analog' },
        { key: 'light_analog', val: data.light_analog, info: SENSOR_NAMES.light_analog, raw: 'light_analog' },
        { key: 'uv_analog', val: data.uv_analog, info: SENSOR_NAMES.uv_analog, raw: 'uv_analog' },
        { key: 'motion', val: data.motion, info: SENSOR_NAMES.motion, raw: 'motion' },
        { key: 'soil_moisture', val: data.soil_moisture, info: SENSOR_NAMES.soil_moisture, raw: 'soil_moisture' },
        { key: 'dust_density', val: data.dust_density, info: SENSOR_NAMES.dust_density, raw: 'dust_density' }
    ];

    container.innerHTML = sensors.map(s => {
        const health = getHealth(s.val, s.info);
        const diagMsgs = [];
        if (s.val === 0 && ['uv_analog', 'soil_moisture', 'dust_density'].includes(s.raw)) {
            diagMsgs.push('⚠️ A ler 0 — verificar ligação');
        }
        if (s.raw === 'water_level' && (s.val === undefined || s.val < 0)) {
            diagMsgs.push('⚠️ Sensor ultrassónico sem eco — verificar montagem');
        }
        if (s.info.warnHigh !== null && s.val > s.info.warnHigh) {
            diagMsgs.push(`⚠️ Acima do limiar: ${s.info.warnHigh}${s.info.unit}`);
        }
        if (s.val !== undefined && history.length > 5) {
            const recent = history.slice(-5).map(h => h[s.raw]).filter(v => v !== undefined);
            const allSame = recent.length > 1 && recent.every(v => v === recent[0]);
            if (allSame && s.info.card !== 'motion') {
                diagMsgs.push('⚠️ Valor não muda — possível sensor bloqueado');
            }
        }
        if (!diagMsgs.length) diagMsgs.push('✅ A funcionar normalmente');

        return `
            <div class="diag-card ${health.status}">
                <div class="diag-header">
                    <h3>${s.info.icon} ${s.info.label}</h3>
                    <span class="diag-badge ${health.status}">${health.status.toUpperCase()}</span>
                </div>
                <div class="diag-details">
                    <div class="detail"><span class="label">Leitura</span><span class="val">${formatCardVal(s.val, s.info)} ${s.info.unit}</span></div>
                    <div class="detail"><span class="label">Intervalo</span><span class="val">${s.info.min} — ${s.info.max}</span></div>
                </div>
                <div class="diag-msg ${health.status}">${diagMsgs.join('<br>')}</div>
            </div>
        `;
    }).join('');
}

function buildThresholds() {
    const container = document.getElementById('alert-thresholds');
    container.innerHTML = THRESHOLDS.map(t => {
        const u = t.field === 'temperature' || t.field === 'water_temp' ? '°C' : t.field === 'water_level' ? ' cm' : t.field === 'humidity' ? '%' : t.field === 'dust_density' ? ' mg/m³' : '';
        const c = t.sev === 'critico' ? '#d63031' : t.sev === 'alerta' ? '#fdcb6e' : '#0984e3';
        const bg = t.sev === 'critico' ? 'rgba(214,48,49,0.2)' : t.sev === 'alerta' ? 'rgba(253,203,110,0.2)' : 'rgba(9,132,227,0.2)';
        return `<div class="threshold-item"><span class="sensor-name">${t.label}</span><span class="range">${t.dir === 'high' ? '>' : t.dir === 'low' ? '<' : '='} ${t.value}${u}</span><span style="padding:0.1rem 0.4rem;border-radius:4px;font-size:0.7rem;background:${bg};color:${c}">${t.sev.toUpperCase()}</span></div>`;
    }).join('');
}

function buildSensorList() {
    const list = document.getElementById('sensor-list');
    list.innerHTML = Object.values(SENSOR_NAMES).map(s => `<li>${s.icon} ${s.label} (${s.unit || '0-1023'})</li>`).join('');
}

function setDataCount(n) {
    document.getElementById('data-count').textContent = `${n} registos`;
}

function setStatus(state, text) {
    const dot = document.getElementById('status-indicator');
    const txt = document.getElementById('status-text');
    dot.className = `dot ${state}`;
    txt.textContent = text;
}

async function fetchData() {
    try {
        const [latestRes, historyRes] = await Promise.all([
            fetch('/api/latest'),
            fetch(`/api/history?limit=${MAX_POINTS}`)
        ]);
        if (latestRes.ok) {
            const latest = await latestRes.json();
            buildCards(latest);
            checkAlerts(latest);
            buildDiagnostics(latest);
            setStatus('online', 'Online — Dados do charco');
            document.getElementById('last-update').textContent = 'Última atualização: ' + (latest.timestamp ?? '--');
        } else setStatus('warning', 'A aguardar primeira leitura...');
        if (historyRes.ok) {
            history = await historyRes.json();
            updateCharts();
            setDataCount(history.length);
        }
    } catch (err) {
        setStatus('offline', 'Offline — Erro de conexão ao servidor');
    }
}

document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
        if (btn.dataset.tab === 'sensores' && history.length) buildDiagnostics(history[history.length - 1]);
    });
});

initCharts();
buildThresholds();
buildSensorList();
setInterval(fetchData, 3000);
fetchData();
