export const ESP32_CPP_CODE = `/*
 * F1 Race Start Light - ESP32 Hardware Firmware
 * Hardware: ESP32 + Push Button on GPIO 4 connected to GND
 * Logic: Sends "START" over Serial (115200 baud) upon debounced button press.
 *
 * Board: ESP32 Dev Module / ESP32-WROOM-32
 * Compiler: Arduino IDE or PlatformIO
 */

#include <Arduino.h>

// Pin Configuration
const int BUTTON_PIN = 4; // GPIO 4 connected to physical button (Active LOW)

// Debouncing Parameters
const unsigned long DEBOUNCE_DELAY_MS = 50; // 50ms software debounce period

// Button State Variables
int lastRawButtonState = HIGH;      // Last raw reading from the GPIO pin
int debouncedButtonState = HIGH;   // Current stable debounced state
unsigned long lastDebounceTime = 0; // Timestamp of the last raw state change

void setup() {
  // Initialize Serial communication at 115200 baud rate
  Serial.begin(115200);
  
  // Wait brief period for Serial Monitor / Python host connection
  delay(500);
  Serial.println("==========================================");
  Serial.println("  ESP32 F1 START LIGHT CONTROLLER ACTIVE  ");
  Serial.println("  Baud Rate: 115200 | Button Pin: GPIO 4   ");
  Serial.println("==========================================");

  // Configure GPIO 4 with internal pull-up resistor.
  // When button is unpressed -> GPIO 4 reads HIGH (3.3V)
  // When button is pressed   -> GPIO 4 connects to GND -> reads LOW (0V)
  pinMode(BUTTON_PIN, INPUT_PULLUP);
}

void loop() {
  // Read current raw digital state of GPIO 4
  int currentRawReading = digitalRead(BUTTON_PIN);

  // Check if raw pin reading changed due to noise or button action
  if (currentRawReading != lastRawButtonState) {
    // Reset the debounce timer
    lastDebounceTime = millis();
    lastRawButtonState = currentRawReading;
  }

  // If the pin reading has remained stable for longer than the debounce delay
  if ((millis() - lastDebounceTime) > DEBOUNCE_DELAY_MS) {
    // Check if the debounced state has toggled
    if (currentRawReading != debouncedButtonState) {
      debouncedButtonState = currentRawReading;

      // Check for falling edge (Button transition HIGH -> LOW = Pressed)
      if (debouncedButtonState == LOW) {
        // Send the exact command string expected by Python GUI
        Serial.println("START");
        
        // Debug message (optional)
        // Serial.println("[DEBUG] Button Triggered -> START command emitted");
      }
    }
  }
}
`;
