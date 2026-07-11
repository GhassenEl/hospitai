/**
 * HospitAI — firmware STM32 (HAL / CubeIDE stub)
 * Publie télémétrie ICU via module MQTT (ex. ESP co-processeur ou W5500).
 * Ce fichier illustre la boucle embarquée côté MCU.
 */
#include <stdio.h>
#include <stdint.h>
#include <string.h>

#define DEVICE_ID "STM32-ICU-B03"
#define PATIENT_CODE "PAT-1002"
#define ROOM "B-03"

typedef struct {
  float heart_rate;
  float spo2;
  float temperature_c;
} Vitals;

/* Remplacer par drivers ADC / I2C réels */
Vitals sensors_read(void) {
  Vitals v = { 110.0f, 90.0f, 38.2f };
  return v;
}

/* Publie via stack MQTT (lwIP + MQTT client / bridge UART→ESP32) */
void mqtt_publish_telemetry(const Vitals *v) {
  char json[220];
  snprintf(json, sizeof(json),
           "{\"type\":\"stm32\",\"room\":\"%s\",\"patientCode\":\"%s\","
           "\"vitals\":{\"heartRate\":%.1f,\"spo2\":%.1f,\"temperature\":%.1f,\"bloodPressure\":\"95/60\"}}",
           ROOM, PATIENT_CODE, v->heart_rate, v->spo2, v->temperature_c);
  /* mqtt_client_publish("hospitai/iot/" DEVICE_ID "/telemetry", json); */
  (void)json;
}

void mqtt_publish_alert(const char *msg) {
  char json[240];
  snprintf(json, sizeof(json),
           "{\"type\":\"stm32\",\"room\":\"%s\",\"patientCode\":\"%s\","
           "\"alert\":true,\"severity\":\"critical\",\"message\":\"%s\"}",
           ROOM, PATIENT_CODE, msg);
  /* mqtt_client_publish("hospitai/iot/" DEVICE_ID "/alert", json); */
  (void)json;
}

int main(void) {
  /* HAL_Init(); SystemClock_Config(); MX_GPIO_Init(); ... */
  for (;;) {
    Vitals v = sensors_read();
    mqtt_publish_telemetry(&v);
    if (v.spo2 < 92.0f) {
      mqtt_publish_alert("SpO2 critique ICU STM32");
    }
    /* HAL_Delay(3000); */
  }
}
