# 🐸 Sistema de Monitorização do Ecossistema do Charco

```
Arduino (sensores) → Serial USB → Python (serial_reader.py) → SQLite → Flask (app.py) → Website (Chart.js)
```

Dashboard completo para monitorização de um **ecossistema de charco** (água + terra + ar), com diagnóstico de sensores, alertas em tempo real e histórico.

---

## Funcionalidades

- **Dashboard em tempo real** — 10 sensores monitorizados (ar, água, solo)
- **Nível da água do charco** — HC-SR04 ultrassónico mede a distância à superfície
- **Temperatura da água** — LM35 submerso no charco
- **Gráficos históricos** — 4 gráficos: temperaturas, humidade/nível, gás/partículas, luz/UV
- **Diagnóstico de sensores** — Página dedicada que deteta automaticamente sensores desligados/avariados
- **Alertas inteligentes** — Banners visuais para temperatura alta/baixa, gás, nível de água crítico
- **Deteção de animais** — PIR regista visitas ao charco
- **Base de dados SQLite** — Todo o histórico persistido
- **API REST** — Endpoints para integração externa
- **Health Check** — Endpoint `/api/health` com estado de cada sensor

---

## Kits Utilizados

### KS0190 — Environmental Monitoring Kit
| Sensor | No Charco | Símbolo |
|--------|-----------|---------|
| DHT11 | Temperatura e Humidade do ar | 🌡️💧 |
| MQ-135 | Gases da decomposição / qualidade do ar | 🌫️ |
| TEMT6000 | Luz solar para o ecossistema | ☀️ |
| GUVA-S12SD | Radiação UV (afeta vida aquática) | 🕶️ |
| PIR | Detetar animais a visitar o charco | 🐾 |
| Sensor de Solo | Condutividade da água do charco | 🌊 |
| GP2Y10 | Partículas em suspensão no ar | 💨 |

### KS0349 — 48 in 1 Sensor Kit (adicionados ao projeto)
| Sensor | No Charco | Símbolo |
|--------|-----------|---------|
| **HC-SR04** Ultrassónico | **Nível da água do charco** | 📏 |
| **LM35** Temperatura | **Temperatura da água** | 🌡️ |

---

## Passo a Passo

### PASSO 1: Instalar o Arduino IDE
1. Descarregar em https://www.arduino.cc/en/software
2. Abrir Arduino IDE
3. Ir a **Ferramentas → Gestor de Bibliotecas**
4. Pesquisar e instalar **"DHT sensor library" by Adafruit**

### PASSO 2: Montar a V5 Shield
Encaixar a **V5 Shield** por cima da placa **KEYESTUDIO REV4**. Alinhar os pinos com cuidado.

### PASSO 3: Ligar os Sensores

Cada sensor tem 3 fios: **Preto (GND)** → pino G, **Vermelho (VCC/5V)** → pino V, **Amarelo (Sinal)** → pino S

| Sensor | Pino no Arduino | Notas |
|--------|----------------|-------|
| **DHT11** (Temperatura/Humidade) | Digital 5 | Temperatura do ar |
| **MQ-135** (Gás) | Analógico A2 + Digital 2 | Qualidade do ar |
| **TEMT6000** (Luz) | Analógico A0 | Luz solar |
| **GUVA-S12SD** (UV) | Analógico A1 | Radiação UV |
| **PIR** (Movimento) | Digital 3 | Detetar animais |
| **Sensor Solo** | Analógico A4 | Condutividade da água do charco |
| **GP2Y10** (Poeira) | Digital 7 + Analógico A3 | Partículas no ar |
| **HC-SR04** (Nível Água) | Digital 6 (Trig) + Digital 8 (Echo) | Distância à superfície da água |
| **LM35** (Temp. Água) | Analógico A5 | Temperatura da água (impermeabilizar!) |
| **Buzzer** (opcional) | Digital 4 | Alarme |
| **LEDs** (opcionais) | Digital 9, 10, 11 | Indicadores |

> ⚡ Todos os sensores usam VCC→5V e GND→GND. Os módulos de 3 pinos ligam-se diretamente aos blocos G-V-S da V5 Shield.

### PASSO 4: Carregar o Código para o Arduino
1. No Arduino IDE: **Ficheiro → Abrir** → `arduino/environmental_monitor/`
2. **Ferramentas → Placa → Arduino AVR Boards → Arduino Uno**
3. **Ferramentas → Porta** → selecionar a porta do Arduino
4. Clicar em **Carregar** (→)

### PASSO 5: Descobrir a Porta COM
1. No Arduino IDE: **Ferramentas → Porta** — anotar (ex: COM3, COM8)
2. **Fechar o Arduino IDE** (liberta a porta para o Python)

### PASSO 6: Instalar Python e Dependências
```bash
pip install flask pyserial flask-cors
```

### PASSO 7: Iniciar o Sistema
```bash
cd C:\Users\betue\Desktop\Monitorizacao_IOT
python run.py COM8
```

### PASSO 8: Ver o Dashboard
Abrir o browser em: **http://127.0.0.1:5000**

---

## Navegação no Website

| Separador | Conteúdo |
|-----------|----------|
| **Dashboard** | Cards com leituras atuais + gráficos em tempo real |
| **Diagnóstico Sensores** | Tabela detalhada com estado de cada sensor, valores brutos, intervalos esperados e deteção de avarias |
| **Alertas** | Histórico de alertas + limiares configurados |
| **Sobre** | Informações do sistema, arquitetura e API REST |

### Dashboard — Indicadores de Saúde
Cada card tem um **ponto colorido** no canto superior direito:
- 🟢 **Verde** — Sensor a funcionar normalmente
- 🟡 **Amarelo** — Valor fora do intervalo ideal
- 🔴 **Vermelho** — Sensor não detetado ou avariado

---

## API REST

| Endpoint | Descrição |
|----------|-----------|
| `GET /` | Página principal do dashboard |
| `GET /api/latest` | Última leitura de todos os sensores |
| `GET /api/history?limit=100` | Histórico das últimas N leituras |
| `GET /api/health` | Estado de saúde de cada sensor (OK/avariado) |

Exemplo `/api/health`:
```json
{
  "status": "ok",
  "total_readings": 150,
  "sensors": {
    "temperature": { "value": 26.8, "unit": "°C", "ok": true },
    "soil_moisture": { "value": 0, "unit": "", "ok": false }
  }
}
```

---

## Estrutura de Ficheiros

```
Monitorizacao_IOT/
├── arduino/
│   └── environmental_monitor/
│       └── environmental_monitor.ino   # Código do Arduino
├── backend/
│   ├── app.py                          # Servidor web Flask + API REST
│   ├── database.py                     # Modelo SQLite
│   ├── serial_reader.py                # Leitor da porta série
│   └── requirements.txt               # Dependências Python
├── frontend/
│   ├── index.html                      # SPA com 4 separadores
│   ├── style.css                       # Tema dark profissional
│   └── app.js                          # Lógica com Chart.js
├── data/
│   └── sensors.db                      # Base de dados (criada automaticamente)
├── run.py
└── README.md
```

---

## Interpretar os Valores dos Sensores

### Tabela de Leitura

| Sensor | Valor Normal (charco) | Acção se ler sempre 0 |
|--------|----------------------|----------------------|
| **Temperatura Ar** | 15-30°C | Verificar ligação do DHT11 |
| **Humidade Ar** | 30-70% | Verificar ligação do DHT11 |
| **Temp. Água** | 10-30°C | Verificar LM35 (impermeabilizar) |
| **Nível Água** | 5-50 cm (distância sensor→água) | HC-SR04 apontado para água? |
| **Gás (MQ-135)** | 50-300 (analógico) | Deixar aquecer 2 min |
| **Luminosidade** | 0-1023 | Apontar para luz |
| **UV** | 0-1023 (interior ≈0-50) | Expor ao sol |
| **Movimento (PIR)** | 0 ou 1 | Agitar a mão |
| **Condutiv. Água** | 0-400 (água) / 800-1023 (seco) | Dentro de água? |
| **Partículas** | 0-0.15 mg/m³ | Soprar no sensor |

### Sensor a ler sempre 0?
Usa o separador **"Diagnóstico Sensores"** no website — ele deteta automaticamente:
- Leituras consistentes a zero → **"Sensor não detetado (0)"**
- Valores que não mudam → **"Valor bloqueado"**
- Fora do intervalo esperado → **"Valor fora do normal"**

---

## 🏗️ Sugestões para a Maquete do Charco

### Layout 3D sugerido

```
        ┌──────────────────────────────────────────┐
        │            ☀️ LUZ SOLAR                  │
        │            (TEMT6000)                    │
        │                                          │
        │   🌡️ DHT11 (AR)        🕶️ UV            │
        │   26°C / 48%          (telhado)          │
        │                                          │
        │   ┌────────────────────────┐             │
        │   │      🐸 CHARCO         │             │
        │   │                        │             │
        │   │  📏 HC-SR04 ↓          │  🌫️ MQ-135 │
        │   │  (mede nível)          │  (gases)    │
        │   │                        │             │
        │   │  🌊 Sensor SOLO        │  💨 GP2Y10 │
        │   │  (condutividade)       │  (poeira)   │
        │   │                        │             │
        │   │  🌡️ LM35 (temp água)   │             │
        │   └────────────────────────┘             │
        │                                          │
        │        🐾 PIR (animais)                  │
        └──────────────────────────────────────────┘
                          │ USB
        ┌─────────────────┴───────────────┐
        │   Computador                    │
        │   http://localhost:5000         │
        └─────────────────────────────────┘
```

### Distribuição dos Sensores na Maquete

| Zona | Sensor | Posição |
|------|--------|---------|
| **🌤️ Ar** | DHT11 | suspenso no centro, acima do charco |
| **🌤️ Ar** | MQ-135 | lateral, perto da margem |
| **🌤️ Ar** | GP2Y10 | lateral, abertura para entrada de ar |
| **☀️ Superfície** | TEMT6000 | topo da maquete, voltado para cima |
| **☀️ Superfície** | GUVA-S12SD | topo, ao lado do TEMT6000 |
| **🌊 Água** | Sensor Solo | dentro de água, submerso |
| **🌊 Água** | HC-SR04 | suspenso sobre a água, apontado para baixo |
| **🌊 Água** | LM35 | submerso na água |
| **🌿 Margem** | PIR | borda do charco, detetar aproximações |

### Materiais para a Maquete
- **Base**: Madeira ou cartão (60×40cm)
- **Charco**: Bacia plástica ou recipiente pintado de azul
- **Terra**: Terra vegetal ou argila nas margens
- **Vegetação**: Musgo, plantas pequenas, pedras
- **Estrutura**: Arame ou suportes para fixar os sensores
- **Água real**: Podes encher o charco com água verdadeira (o LM35 e o sensor Solo são à prova)

### ⚠️ Impermeabilização do LM35 (Temperatura da Água)

O LM35 não é à prova de água. Para o submergir no charco:

1. **Meter dentro de um canudo** ou palhinha e selar com cola quente
2. **OU** usar tubo termo-retrátil (deixar a parte sensora descoberta)
3. **OU** revestir com resina epóxi (o melhor)
4. **Alternativa**: colar o LM35 na **parte de fora** do recipiente do charco (mede por condução térmica através da parede)

---

## Resolução de Problemas

| Problema | Causa Provável | Solução |
|----------|---------------|---------|
| "Port not found" | Porta errada | `python run.py COMx` com a porta correta |
| CSS/JS não carregam | URL errado | Usar `/frontend/style.css` no HTML |
| Dados aparecem "0" | Sensor desligado | Ver separador "Diagnóstico Sensores" |
| DHT11 sempre 0 | Biblioteca não instalada | Instalar "DHT sensor library" no Arduino IDE |
| HC-SR04 sempre -1 | Sem eco | Verificar se está apontado para a água; alimentação 5V |
| LM35 valores estranhos | Não impermeabilizado | Secar o sensor, isolar com tubo termo-retrátil |
| "Sensor Solo" lê 0 na água | Comportamento correto | Água = condutividade alta = valor ~0. É esperado! |
| Serial com lixo | Baud rate errado | Verificar 9600 no Arduino e no Python |
| Flask não inicia | Dependências | `pip install flask flask-cors pyserial` |

---

## Alertas Configurados

| Condição | Severidade | Para o Charco |
|----------|-----------|---------------|
| Temperatura Ar > 35°C | ⚠️ | Stress térmico |
| Temperatura Ar < 5°C | ⚠️ | Frio extremo |
| **Temperatura Água > 30°C** | **🔴 Crítico** | **Perigoso para peixes/vida aquática** |
| **Temperatura Água < 5°C** | **🔴 Crítico** | **Água muito fria** |
| **Nível Água alto (>25cm)** | **🔴 Crítico** | **Charco a baixar** |
| Humidade > 85% | ⚠️ | Ambiente muito húmido |
| Gás (MQ-135) > 600 | 🔴 Crítico | Decomposição excessiva |
| Partículas > 0.15 mg/m³ | 🔴 Crítico | Poluição do ar |
| UV > 500 | ⚠️ | Radiação forte |
| Animal Visitante | ℹ️ | Apenas informativo |

Os limiares podem ser ajustados no ficheiro `frontend/app.js` (array `THRESHOLDS`).

---

## Melhorias Futuras

- [x] ✅ HC-SR04 para nível da água
- [x] ✅ LM35 para temperatura da água
- [ ] Sensor de pH da água (muito importante para charco)
- [ ] Sensor de turbidez da água
- [ ] Bomba de circulação controlada por relé
- [ ] Notificações por email/telegram quando nível baixo
- [ ] Câmara para observar visitantes (PIR + foto)
- [ ] Autenticação no website
- [ ] Exportar dados para CSV
- [ ] Gráfico de calibração do MQ-135 para ppm real
