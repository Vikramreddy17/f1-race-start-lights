<div align="center">
  <img src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" width="100%" alt="F1 Race Start Header" />
  
  # 🏎️ F1 Race Start Light System
  
  [![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
  [![React](https://img.shields.io/badge/React-19.x-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.x-38B2AC?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
  [![ESP32](https://img.shields.io/badge/Hardware-ESP32-E7352C?style=for-the-badge&logo=espressif&logoColor=white)](https://www.espressif.com/)
  [![Python](https://img.shields.io/badge/Python-3.x-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
  
  <p><strong>A hardware-software prototype package featuring real-time telemetry, Web Serial connectivity, synthetic audio feedback, C++ microcontroller firmware, and a Python GUI dashboard.</strong></p>
</div>

---

## 📖 Overview

The **F1 Race Start Light System** is a complete end-to-end prototyping suite designed to simulate and master the FIA Formula 1 race start sequence. This repository contains three primary components:

1. 💻 **Interactive Web Simulator & Telemetry Dashboard**: A high-fidelity, web-based simulator built with React and TypeScript, incorporating Web Serial to communicate directly with physical hardware and Web Audio synthesis for authentic start sound FX.
2. 🔌 **ESP32 Microcontroller Firmware (C++)**: Controls physical hardware (gantry LEDs, input buttons, buzzer alerts) and acts as a USB bridge to trigger web and desktop simulator sequences.
3. 🐍 **Python Tkinter & Pygame GUI Client**: A desktop application that provides local serial control, offline telemetry capture, sound asset generation, and reaction analysis.

---

## 🖼️ Visual Gallery

### 1. Web Simulator Telemetry Dashboard
<div align="center">
  <img src="assets/f1_simulator_ui.jpg" width="80%" alt="F1 Simulator Web Dashboard" />
  <p><em>Figure 1: React-based Interactive Control Panel featuring live start light housing, reaction log, and serial bridge console.</em></p>
</div>

### 2. ESP32 Hardware Wiring Schematic
<div align="center">
  <img src="assets/f1_wiring_diagram.jpg" width="80%" alt="ESP32 Wiring Diagram" />
  <p><em>Figure 2: Physical layout connecting an ESP32 board to control button, pull-up resistor circuit, and indicator LEDs.</em></p>
</div>

---

## ⚙️ How It Works

### The F1 Start Light Sequence
1. **Ready State**: Gantry lights are off. Pressing the **Start Button** (on the web UI, Python GUI, or physical hardware) triggers the countdown.
2. **Lights On Sequence**: Five pairs of red lights illuminate sequentially from left to right at **1.0-second intervals**.
3. **Hold State**: With all five lights lit, the system waits for a **random delay period** (between 0.2 and 3.0 seconds).
4. **Lights Out / GO**: All lights extinguish simultaneously. This is the signal to react!
5. **Reaction Measurement**: 
   * **Clean Reaction**: The millisecond timer measures the time between Lights Out and button press.
   * **Jump Start (False Start)**: Pressing the button *before* the lights extinguish triggers an immediate violation sound and logs a `JUMP_START`.

---

## ⚡ Hardware Details & Wiring

The firmware is designed for the **ESP32 (WROOM-32)** board.

### GPIO Pin Mapping
* **GPIO 4**: Push button configured as `INPUT_PULLUP` (Active LOW, grounds on press).
* **Baud Rate**: `115200` baud.

### Wiring Schematic Breakdown
1. Connect the ESP32 Ground (`GND`) to the negative rail of your breadboard.
2. Wire one side of the momentary push button to `GPIO 4` and the other side to `GND`.
3. An internal pull-up resistor keeps the pin state `HIGH` when open. When pressed, it pulls `LOW` to register a trigger.
4. (Optional) External buzzer and LEDs can be mapped to GPIO outputs to sync physical illumination with web/desktop sequences.

---

## 🖥️ Serial Monitor & Protocol Specification

The ESP32 communicates via standard Serial connection (UART) over MicroUSB/USB-C at **115200 baud**. 

### 📡 Device Initialization Log
When the ESP32 boots up, it broadcasts the following greeting to the Serial Monitor:
```text
==========================================
  ESP32 F1 START LIGHT CONTROLLER ACTIVE  
  Baud Rate: 115200 | Button Pin: GPIO 4   
==========================================
```

### 📡 Telemetry Protocol
* **Button Pressed**: When the physical button on GPIO 4 is pressed, the ESP32 emits the exact string:
  ```text
  START
  ```
* **Incoming logs**: The web and desktop client capture the `START` string from the serial buffer to initiate the countdown sequence.
* **Console logs**: 
  ```text
  [18:42:38] USB Serial Connected at 115200 baud.
  [18:42:45] RX: START
  [18:42:45] "START" signal detected from GPIO 4 button!
  ```

---

## 🚀 Installation & Quick Start

### 1. Web App Setup (React + Vite)
**Prerequisites**: [Node.js](https://nodejs.org/) (v18+)

```bash
# Clone the repository
git clone https://github.com/Vikramreddy17/f1-race-start-lights.git
cd f1-race-start-lights

# Install npm dependencies
npm install

# Run the local development server
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in **Google Chrome**, **Microsoft Edge**, or **Opera** to access the dashboard and utilize the Web Serial API.

---

### 2. Desktop App Setup (Python)
**Prerequisites**: Python 3.8+

```bash
# Navigate to python script directory
cd src/data # or wherever pythonCode.py is exported

# Install serial communication and audio support libraries
pip install pyserial pygame

# Run the python desktop dashboard
python pythonCode.py
```
*Note: If the audio assets (`beep.wav`, `revving.wav`, `go.wav`) are missing, the Python client automatically synthesizes WAV audio files locally on its first boot.*

---

### 3. Microcontroller Upload (Arduino IDE)
1. Open the Arduino IDE.
2. Select your board (e.g., **ESP32 Dev Module**) and active COM Port.
3. Copy the C++ firmware from the `ESP32 C++` tab in the web simulator.
4. Click **Upload**. Open the Serial Monitor at **115200 Baud** to verify output.

---

🏁 *React dashboard design built using modern Tailwind styling, glassmorphism UI, and fully responsive layouts.*
