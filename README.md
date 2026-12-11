# Monitorização IoT de um charco

Projeto escolar (2026) para monitorizar um charco com sensores ligados a um Arduino.
As leituras são enviadas para o PC pela porta série, guardadas numa base de dados SQLite
e mostradas num site com gráficos e alertas.

```
Arduino (sensores) -> porta série (USB) -> Python -> SQLite -> Flask -> site (Chart.js)
```

O meu trabalho: montei o circuito com os sensores e escrevi parte do código, com apoio de IA.

## Sensores

| Sensor | O que mede | Pino |
|---|---|---|
| DHT11 | Temperatura e humidade do ar | D5 |
| LM35 | Temperatura da água | A5 |
| HC-SR04 | Nível da água (distância à superfície) | D6 (Trig), D8 (Echo) |
| MQ-135 | Gases / qualidade do ar | A2, D2 |
| TEMT6000 | Luz | A0 |
| GUVA-S12SD | Radiação UV | A1 |
| Sensor de solo | Condutividade da água | A4 |
| GP2Y10 | Partículas no ar | D7, A3 |
| PIR | Movimento (animais junto ao charco) | D3 |

Placa: KEYESTUDIO REV4 (compatível com Arduino Uno) com uma V5 Shield.

## Como correr

1. Abrir `arduino/environmental_monitor/` no Arduino IDE, instalar a biblioteca
   "DHT sensor library" (Adafruit) e carregar o código para a placa.
2. Ver a porta do Arduino (ex.: COM8) e fechar o Arduino IDE, para libertar a porta.
3. Instalar as dependências e iniciar:
   ```
   pip install -r backend/requirements.txt
   python run.py COM8
   ```
4. Abrir http://127.0.0.1:5000

## O site

- **Dashboard:** leituras atuais e gráficos
- **Diagnóstico:** estado de cada sensor (deteta sensores desligados ou com valores bloqueados)
- **Alertas:** temperatura, gás e nível da água fora dos limites

## API

| Endpoint | Devolve |
|---|---|
| `GET /api/latest` | Última leitura de todos os sensores |
| `GET /api/history?limit=100` | Últimas N leituras |
| `GET /api/health` | Estado de cada sensor |

## Estrutura

```
arduino/    código do Arduino
backend/    servidor Flask, leitura da porta série e base de dados
frontend/   página web (HTML, CSS, JavaScript com Chart.js)
data/       base de dados SQLite (criada ao correr)
run.py      inicia tudo
```
