#include <DHT.h>

#define DHTPIN 5
#define DHTTYPE DHT11
DHT dht(DHTPIN, DHTTYPE);

#define GP2Y_LED 7
#define GP2Y_OUT A3
#define GAS A2
#define GAS_D 2
#define S12SD A1
#define TEMT A0
#define SOIL A4
#define PIR 3
#define TRIG 6
#define ECHO 8
#define LM35 A5

unsigned long lastRead = 0;
const int interval = 3000;

int soilReadings[5] = {0};
int soilIdx = 0;
int dustReadings[5] = {0};
int dustIdx = 0;

void setup() {
  Serial.begin(9600);
  dht.begin();
  pinMode(GP2Y_LED, OUTPUT);
  pinMode(GAS_D, INPUT);
  pinMode(PIR, INPUT);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  digitalWrite(GP2Y_LED, HIGH);
  digitalWrite(TRIG, LOW);
}

int isDisconnected(int raw, int readings[], int *idx, int threshold) {
  readings[*idx] = raw;
  *idx = (*idx + 1) % 5;
  int sum = 0;
  for (int i = 0; i < 5; i++) sum += readings[i];
  return (sum / 5 < threshold) ? 1 : 0;
}

float readWaterLevel() {
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long duration = pulseIn(ECHO, HIGH, 30000);
  if (duration == 0) return -1;
  float distance = (duration * 0.0343) / 2.0;
  if (distance > 400) return -1;
  return distance;
}

float readWaterTemp() {
  int raw = analogRead(LM35);
  float voltage = raw * (5.0 / 1024.0);
  return voltage * 100.0;
}

void loop() {
  if (millis() - lastRead >= interval) {
    lastRead = millis();

    float temp = dht.readTemperature();
    float hum = dht.readHumidity();
    int dhtOk = 1;
    if (isnan(temp) || isnan(hum)) { temp = 0; hum = 0; dhtOk = 0; }

    int gasAnalog = analogRead(GAS);
    int gasDigital = digitalRead(GAS_D);
    int light = analogRead(TEMT);
    int uv = analogRead(S12SD);
    int motion = digitalRead(PIR);
    int soil = analogRead(SOIL);
    int soilOk = isDisconnected(soil, soilReadings, &soilIdx, 10);

    digitalWrite(GP2Y_LED, LOW);
    delayMicroseconds(280);
    int dustRaw = analogRead(GP2Y_OUT);
    delayMicroseconds(40);
    digitalWrite(GP2Y_LED, HIGH);
    float dustVoltage = dustRaw * (5.0 / 1024.0);
    float dustDensity = 0.17 * dustVoltage - 0.1;
    if (dustDensity < 0) dustDensity = 0;
    delayMicroseconds(9680);
    int dustOk = isDisconnected(dustRaw, dustReadings, &dustIdx, 5);

    float waterLevel = readWaterLevel();
    float waterTemp = readWaterTemp();
    int waterTempOk = (waterTemp > -5 && waterTemp < 60) ? 1 : 0;

    Serial.print("{\"v\":4");
    Serial.print(",\"t\":");
    Serial.print(temp, 1);
    Serial.print(",\"h\":");
    Serial.print(hum, 1);
    Serial.print(",\"do\":");
    Serial.print(dhtOk);
    Serial.print(",\"gas\":");
    Serial.print(gasAnalog);
    Serial.print(",\"gas_d\":");
    Serial.print(gasDigital);
    Serial.print(",\"lux\":");
    Serial.print(light);
    Serial.print(",\"uv\":");
    Serial.print(uv);
    Serial.print(",\"pir\":");
    Serial.print(motion);
    Serial.print(",\"soil\":");
    Serial.print(soil);
    Serial.print(",\"so\":");
    Serial.print(soilOk);
    Serial.print(",\"do2\":");
    Serial.print(dustOk);
    Serial.print(",\"dust\":");
    Serial.print(dustDensity, 3);
    Serial.print(",\"wl\":");
    Serial.print(waterLevel, 1);
    Serial.print(",\"wt\":");
    Serial.print(waterTemp, 1);
    Serial.print(",\"wto\":");
    Serial.print(waterTempOk);
    Serial.println("}");
  }
}
