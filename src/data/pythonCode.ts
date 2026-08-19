export const PYTHON_GUI_CODE = `import sys
import time
import random
import math
import struct
import wave
import os
import threading
import queue
import tkinter as tk
from tkinter import ttk, messagebox

# Third-party library imports
try:
    import serial
    import serial.tools.list_ports
    PYSERIAL_AVAILABLE = True
except ImportError:
    PYSERIAL_AVAILABLE = False

try:
    import pygame
    PYGAME_AVAILABLE = True
except ImportError:
    PYGAME_AVAILABLE = False


# ==============================================================================
# AUDIO GENERATOR HELPER
# Generates placeholder WAV files automatically if missing so Python runs 100% smoothly
# ==============================================================================
def ensure_sound_files():
    """Generates synthetic sound files if beep.wav, revving.wav, or go.wav do not exist."""
    sound_files = {
        'beep.wav': (880, 0.1, 'sine', 0.5),         # High beep
        'revving.wav': (140, 3.0, 'sawtooth', 0.6),    # Engine rev
        'go.wav': (1400, 0.4, 'square', 0.7)          # Lights out go whistle
    }

    sample_rate = 44100

    for filename, (freq, duration, wave_type, volume) in sound_files.items():
        if not os.path.exists(filename):
            try:
                num_samples = int(sample_rate * duration)
                data = bytearray()

                for i in range(num_samples):
                    t = float(i) / sample_rate
                    if wave_type == 'sine':
                        val = math.sin(2.0 * math.pi * freq * t)
                    elif wave_type == 'sawtooth':
                        # Frequency sweep for engine rev effect
                        current_freq = freq + 120 * math.sin(2.0 * math.pi * 1.5 * t)
                        val = 2.0 * (t * current_freq - math.floor(t * current_freq + 0.5))
                    elif wave_type == 'square':
                        val = 1.0 if math.sin(2.0 * math.pi * freq * t) > 0 else -1.0
                    else:
                        val = math.sin(2.0 * math.pi * freq * t)

                    # Envelope fade out at end
                    fade = 1.0
                    if i > num_samples - 1000:
                        fade = (num_samples - i) / 1000.0

                    packed_val = int(val * volume * fade * 32767)
                    packed_val = max(-32768, min(32767, packed_val))
                    data.extend(struct.pack('<h', packed_val))

                with wave.open(filename, 'w') as f:
                    f.setnchannels(1)
                    f.setsampwidth(2)
                    f.setframerate(sample_rate)
                    f.writeframes(data)
                print(f"[AUDIO] Created synthetic sound asset: {filename}")
            except Exception as e:
                print(f"[AUDIO WARNING] Could not generate {filename}: {e}")


# ==============================================================================
# F1 RACE START LIGHT APPLICATION (TKINTER + PYGAME + PYSERIAL)
# ==============================================================================
class F1StartLightApp:
    def __init__(self, root):
        self.root = root
        self.root.title("F1 Race Start Light Prototype - Controller & Dashboard")
        self.root.geometry("860x650")
        self.root.resizable(False, False)
        self.root.configure(bg="#121417")

        # System State Variables
        self.serial_port = None
        self.is_connected = False
        self.serial_thread = None
        self.serial_queue = queue.Queue()
        self.running = True

        # F1 Sequence State
        self.in_sequence = False
        self.timer_running = False
        self.timer_start_time = 0.0
        self.light_states = [False] * 5

        # Initialize Audio System
        self.init_audio()

        # Build UI Components
        self.setup_styles()
        self.build_ui()

        # Start periodic GUI tasks
        self.root.after(50, self.process_serial_queue)
        self.root.after(30, self.update_timer_loop)

        # Keyboard shortcut: Spacebar triggers start
        self.root.bind("<space>", lambda e: self.trigger_sequence())

    def init_audio(self):
        """Initializes Pygame mixer and loads sound effects."""
        ensure_sound_files()
        self.sounds = {}
        if PYGAME_AVAILABLE:
            try:
                pygame.mixer.init(frequency=44100, size=-16, channels=2, buffer=512)
                if os.path.exists('beep.wav'):
                    self.sounds['beep'] = pygame.mixer.Sound('beep.wav')
                if os.path.exists('revving.wav'):
                    self.sounds['revving'] = pygame.mixer.Sound('revving.wav')
                if os.path.exists('go.wav'):
                    self.sounds['go'] = pygame.mixer.Sound('go.wav')
                print("[AUDIO] Pygame audio initialized successfully.")
            except Exception as e:
                print(f"[AUDIO ERROR] Pygame init failed: {e}")

    def play_sound(self, sound_name, loop=0):
        if PYGAME_AVAILABLE and sound_name in self.sounds:
            try:
                self.sounds[sound_name].play(loops=loop)
            except Exception as e:
                print(f"Sound play error: {e}")

    def stop_sound(self, sound_name):
        if PYGAME_AVAILABLE and sound_name in self.sounds:
            try:
                self.sounds[sound_name].stop()
            except Exception as e:
                print(f"Sound stop error: {e}")

    def setup_styles(self):
        self.style = ttk.Style()
        self.style.theme_use('default')
        self.style.configure('TCombobox', fieldbackground='#1e2229', background='#2b303b', foreground='#ffffff')

    def build_ui(self):
        # Header / Title Bar
        header_frame = tk.Frame(self.root, bg="#1a1d24", height=60, highlightbackground="#2a2e39", highlightthickness=1)
        header_frame.pack(fill="x", padx=15, pady=(15, 10))

        title_label = tk.Label(
            header_frame, 
            text="🏎️ F1 RACE START LIGHT SYSTEM", 
            font=("Helvetica", 16, "bold"), 
            fg="#e10600", 
            bg="#1a1d24"
        )
        title_label.pack(side="left", padx=20, pady=12)

        subtitle_label = tk.Label(
            header_frame, 
            text="ESP32 HARDWARE INTEGRATION PLATFORM", 
            font=("Consolas", 10, "bold"), 
            fg="#8a94a6", 
            bg="#1a1d24"
        )
        subtitle_label.pack(side="right", padx=20)

        # Serial Connection Bar (Glassmorphism inspired dark card)
        conn_frame = tk.Frame(self.root, bg="#1a1d24", bd=0, highlightbackground="#2d3340", highlightthickness=1)
        conn_frame.pack(fill="x", padx=15, pady=5)

        tk.Label(conn_frame, text="COM PORT:", font=("Segoe UI", 10, "bold"), fg="#c5cede", bg="#1a1d24").pack(side="left", padx=(15, 5), pady=10)

        self.port_combo = ttk.Combobox(conn_frame, width=15, state="readonly")
        self.port_combo.pack(side="left", padx=5)
        self.refresh_ports()

        refresh_btn = tk.Button(conn_frame, text="🔄", command=self.refresh_ports, bg="#2d3340", fg="#ffffff", activebackground="#3e4657", activeforeground="#ffffff", bd=0, px=8, py=2)
        refresh_btn.pack(side="left", padx=5)

        tk.Label(conn_frame, text="BAUD: 115200", font=("Consolas", 10), fg="#00ff88", bg="#1a1d24").pack(side="left", padx=15)

        self.connect_btn = tk.Button(
            conn_frame, 
            text="CONNECT ESP32", 
            command=self.toggle_connection, 
            font=("Segoe UI", 9, "bold"), 
            bg="#00aa55", 
            fg="#ffffff", 
            activebackground="#00cc66", 
            bd=0, 
            padx=12, 
            pady=4
        )
        self.connect_btn.pack(side="left", padx=10)

        self.status_label = tk.Label(conn_frame, text="DISCONNECTED", font=("Segoe UI", 9, "bold"), fg="#ff3344", bg="#1a1d24")
        self.status_label.pack(side="right", padx=20)

        # MAIN MECHANICAL HOUSING DISPLAY (DARK GREY ENCLOSURE)
        housing_outer = tk.Frame(self.root, bg="#0d0e11", padx=10, pady=10)
        housing_outer.pack(fill="both", expand=True, padx=15, pady=10)

        # Enclosure Frame (Sleek Dark Grey Housing matching 600mm x 230mm visual mockup)
        self.housing = tk.Frame(housing_outer, bg="#22262e", bd=3, relief="raised", highlightbackground="#3a404d", highlightthickness=2)
        self.housing.pack(fill="both", expand=True, padx=5, pady=5)

        # Light Hoods Container (Row of 5 circular red LED arrays)
        lights_container = tk.Frame(self.housing, bg="#16181d", py=20)
        lights_container.pack(fill="x", padx=25, pady=(25, 10))

        self.canvas_lights = []
        for i in range(5):
            # Outer dark frame for each light visor/hood
            light_box = tk.Frame(lights_container, bg="#121317", bd=2, relief="sunken", width=110, height=110)
            light_box.pack(side="left", expand=True, padx=8)
            light_box.pack_propagate(False)

            canvas = tk.Canvas(light_box, width=100, height=100, bg="#121317", highlightthickness=0)
            canvas.pack(expand=True)
            
            # Outer Bezel
            canvas.create_oval(5, 5, 95, 95, outline="#2c303a", width=4, fill="#181a20")
            
            # Inner Off-State Red Circle
            light_circle = canvas.create_oval(12, 12, 88, 88, fill="#2a0808", outline="#4a1010", width=2)
            
            # LED Matrix Dots overlay pattern
            for r in range(3):
                for c in range(3):
                    dx = 30 + c * 20
                    dy = 30 + r * 20
                    canvas.create_oval(dx-3, dy-3, dx+3, dy+3, fill="#3d1212", outline="")

            self.canvas_lights.append((canvas, light_circle))

        # CENTERED LOWER DIGITAL TIMER BLOCK (Matching reference 200mm display block)
        timer_box = tk.Frame(self.housing, bg="#000000", bd=3, relief="sunken", highlightbackground="#ff0000", highlightthickness=1)
        timer_box.pack(pady=(10, 25), ipadx=30, ipady=5)

        self.timer_label = tk.Label(
            timer_box, 
            text="00:00.0", 
            font=("Consolas", 42, "bold"), 
            fg="#ff1111", 
            bg="#000000", 
            width=8
        )
        self.timer_label.pack()

        # MANUAL CONTROL & DASHBOARD FOOTER
        footer = tk.Frame(self.root, bg="#1a1d24", height=60)
        footer.pack(fill="x", padx=15, pady=(0, 15))

        self.start_btn = tk.Button(
            footer, 
            text="🚀 TRIGGER START SEQUENCE (SPACEBAR)", 
            command=self.trigger_sequence, 
            font=("Segoe UI", 11, "bold"), 
            bg="#e10600", 
            fg="#ffffff", 
            activebackground="#ff2211", 
            activeforeground="#ffffff", 
            bd=0, 
            padx=20, 
            pady=10
        )
        self.start_btn.pack(side="left", padx=15, pady=10)

        self.reset_btn = tk.Button(
            footer, 
            text="⏹ RESET TIMER", 
            command=self.reset_system, 
            font=("Segoe UI", 10, "bold"), 
            bg="#2d3340", 
            fg="#c5cede", 
            activebackground="#3e4657", 
            bd=0, 
            padx=15, 
            pady=10
        )
        self.reset_btn.pack(side="right", padx=15, pady=10)

    # ==========================================================================
    # SERIAL COMMUNICATION (ESP32)
    # ==========================================================================
    def refresh_ports(self):
        if PYSERIAL_AVAILABLE:
            ports = [p.device for p in serial.tools.list_ports.comports()]
            self.port_combo['values'] = ports if ports else ["No Ports Found"]
            if ports:
                self.port_combo.current(0)
        else:
            self.port_combo['values'] = ["pyserial missing"]

    def toggle_connection(self):
        if not PYSERIAL_AVAILABLE:
            messagebox.showerror("Error", "pyserial library is not installed. Run: pip install pyserial")
            return

        if self.is_connected:
            self.disconnect_serial()
        else:
            port = self.port_combo.get()
            if not port or port == "No Ports Found":
                messagebox.showwarning("Warning", "Please select a valid COM port!")
                return
            try:
                self.serial_port = serial.Serial(port, 115200, timeout=0.1)
                self.is_connected = True
                self.connect_btn.config(text="DISCONNECT", bg="#aa2222")
                self.status_label.config(text=f"CONNECTED ({port})", fg="#00ff88")
                
                # Start background serial listener thread
                self.serial_thread = threading.Thread(target=self.serial_listener, daemon=True)
                self.serial_thread.start()
            except Exception as e:
                messagebox.showerror("Serial Error", f"Failed to open port {port}: {e}")

    def disconnect_serial(self):
        self.is_connected = False
        if self.serial_port and self.serial_port.is_open:
            self.serial_port.close()
        self.connect_btn.config(text="CONNECT ESP32", bg="#00aa55")
        self.status_label.config(text="DISCONNECTED", fg="#ff3344")

    def serial_listener(self):
        """Runs in background thread to continuously read serial incoming buffer."""
        while self.is_connected and self.serial_port and self.serial_port.is_open:
            try:
                line = self.serial_port.readline().decode('utf-8', errors='ignore').strip()
                if line:
                    self.serial_queue.put(line)
            except Exception:
                break

    def process_serial_queue(self):
        """Processes messages arriving from the background ESP32 listener thread."""
        while not self.serial_queue.empty():
            msg = self.serial_queue.get()
            print(f"[ESP32 SERIAL]: {msg}")
            if "START" in msg.upper() and not self.in_sequence:
                self.trigger_sequence()
        self.root.after(50, self.process_serial_queue)

    # ==========================================================================
    # LIGHT STATE & UI RENDERING
    # ==========================================================================
    def set_light(self, index, state):
        self.light_states[index] = state
        canvas, circle_id = self.canvas_lights[index]
        if state:
            # Glowing bright red
            canvas.itemconfig(circle_id, fill="#ff0d0d", outline="#ffffff")
        else:
            # Off state dark red
            canvas.itemconfig(circle_id, fill="#2a0808", outline="#4a1010")

    def set_all_lights(self, state):
        for i in range(5):
            self.set_light(i, state)

    # ==========================================================================
    # F1 START LIGHT SEQUENCE LOGIC
    # ==========================================================================
    def trigger_sequence(self):
        if self.in_sequence:
            return
        self.in_sequence = True
        self.start_btn.config(state="disabled", bg="#555555")

        # Step 1: Reset
        self.reset_system()

        # Step 2: Sequential Blink (Lights 1 to 5)
        threading.Thread(target=self.run_f1_sequence, daemon=True).start()

    def run_f1_sequence(self):
        """Executes the exact 7-step F1 start sequence in non-blocking thread."""
        # 2. Sequential Blink (Light 1 to 5 turning ON for 500ms then OFF)
        for i in range(5):
            self.root.after(0, lambda idx=i: self.set_light(idx, True))
            self.play_sound('beep')
            time.sleep(0.5)
            self.root.after(0, lambda idx=i: self.set_light(idx, False))
            time.sleep(0.1)

        # 3. Pause (1-second delay where all lights remain OFF)
        time.sleep(1.0)

        # 4. All ON (All 5 lights turn ON simultaneously + engine revving sound)
        self.root.after(0, lambda: self.set_all_lights(True))
        self.play_sound('revving', loop=-1)

        # 5. Tension Delay (Random duration between 0.2 and 3.0 seconds)
        tension_delay = random.uniform(0.2, 3.0)
        time.sleep(tension_delay)

        # 6. Lights Out & Go! (All lights OFF instantly + play go sound + stop rev)
        self.stop_sound('revving')
        self.play_sound('go')
        self.root.after(0, lambda: self.set_all_lights(False))

        # 7. Timer Start: The precise moment lights go out, start timer
        self.timer_start_time = time.time()
        self.timer_running = True
        self.in_sequence = False
        self.root.after(0, lambda: self.start_btn.config(state="normal", bg="#e10600"))

    def reset_system(self):
        self.timer_running = False
        self.timer_label.config(text="00:00.0")
        self.set_all_lights(False)

    def update_timer_loop(self):
        """Updates the digital timer in real time (00:00.0 format)."""
        if self.timer_running:
            elapsed = time.time() - self.timer_start_time
            minutes = int(elapsed // 60)
            seconds = int(elapsed % 60)
            tenths = int((elapsed * 10) % 10)
            self.timer_label.config(text=f"{minutes:02d}:{seconds:02d}.{tenths:01d}")
        self.root.after(30, self.update_timer_loop)


# ==============================================================================
# MAIN ENTRY POINT
# ==============================================================================
if __name__ == "__main__":
    root = tk.Tk()
    app = F1StartLightApp(root)
    root.mainloop()
`;
