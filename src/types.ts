export type SequencePhase = 
  | 'IDLE' 
  | 'BLINK_1' 
  | 'BLINK_2' 
  | 'BLINK_3' 
  | 'BLINK_4' 
  | 'BLINK_5' 
  | 'PAUSE' 
  | 'ALL_ON' 
  | 'RACING';

export interface ReactionRecord {
  id: string;
  timestamp: string;
  reactionMs: number;
  status: 'VALID' | 'JUMP_START';
  formattedTime: string;
}

export interface SystemConfig {
  sequentialDurationMs: number; // default 500ms
  pauseDurationMs: number;       // default 1000ms
  minTensionMs: number;          // default 200ms
  maxTensionMs: number;          // default 3000ms
  soundEnabled: boolean;
  engineVolume: number;
  beepVolume: number;
  simulatedJumpStartThresholdMs: number;
}

export interface SerialStatus {
  connected: boolean;
  portName?: string;
  baudRate: number;
  lastMessage?: string;
  supported: boolean;
}
