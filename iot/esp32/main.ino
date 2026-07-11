/**
 * HospitAI — firmware ESP32 (Arduino / PlatformIO)
 * Publie les constantes vitales sur MQTT.
 *
 * Topics:
 *   hospitai/iot/{DEVICE_ID}/telemetry
 *   hospitai/iot/{DEVICE_ID}/alert
 *   hospitai/iot/{DEVICE_ID}/cmd   (subscribe)
 */
#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>

const char* WIFI_SSID = "HOSPITAI_WARD";
const char* WIFI_PASS = "changeme";
const char* MQTT_HOST = "192.168.1.10";
const int   MQTT_PORT = 1883;
const char* DEVICE_ID = "ESP32-WARD-A12";
const char* PATIENT   = "PAT-1001";
const char* ROOM      = "A-12";

WiFiClient wifi;
PubSubClient mqtt(wifi);

void publishTelemetry(float hr, float spo2, float temp) {
  StaticJsonDocument<256> doc;
  doc["type"] = "esp32";
  doc["room"] = ROOM;
  doc["patientCode"] = PATIENT;
  JsonObject v = doc.createNestedObject("vitals");
  v["heartRate"] = hr;
  v["spo2"] = spo2;
  v["temperature"] = temp;
  v["bloodPressure"] = "120/80";
  char buf[256];
  serializeJson(doc, buf);
  String topic = String("hospitai/iot/") + DEVICE_ID + "/telemetry";
  mqtt.publish(topic.c_str(), buf);
  if (spo2 < 92) {
    doc["alert"] = true;
    doc["severity"] = "critical";
    doc["message"] = String("SpO2 bas ESP32 ") + spo2;
    serializeJson(doc, buf);
    String alertTopic = String("hospitai/iot/") + DEVICE_ID + "/alert";
    mqtt.publish(alertTopic.c_str(), buf);
  }
}

void onCmd(char* topic, byte* payload, unsigned int len) {
  (void)topic;
  Serial.write(payload, len);
  Serial.println();
}

void reconnect() {
  while (!mqtt.connected()) {
    if (mqtt.connect(DEVICE_ID)) {
      String cmd = String("hospitai/iot/") + DEVICE_ID + "/cmd";
      mqtt.subscribe(cmd.c_str());
    } else {
      delay(2000);
    }
  }
}

void setup() {
  Serial.begin(115200);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) delay(400);
  mqtt.setServer(MQTT_HOST, MQTT_PORT);
  mqtt.setCallback(onCmd);
}

void loop() {
  if (!mqtt.connected()) reconnect();
  mqtt.loop();
  // Remplacer par lecture MAX30102 / MLX90614
  publishTelemetry(75 + random(-3, 4), 96 + random(-2, 2), 36.6);
  delay(5000);
}
