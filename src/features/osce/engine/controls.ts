export const keyMap = [
  { name: 'forward', keys: ['KeyW'] },
  { name: 'back', keys: ['KeyS'] },
  { name: 'left', keys: ['KeyA'] },
  { name: 'right', keys: ['KeyD'] },
  { name: 'run', keys: ['ShiftLeft', 'ShiftRight'] },
  // panah = kamera, supaya bisa main penuh dengan keyboard (ramah touchpad)
  { name: 'camLeft', keys: ['ArrowLeft'] },
  { name: 'camRight', keys: ['ArrowRight'] },
  { name: 'camUp', keys: ['ArrowUp'] },
  { name: 'camDown', keys: ['ArrowDown'] },
]
export type Control = 'forward' | 'back' | 'left' | 'right' | 'run' | 'camLeft' | 'camRight' | 'camUp' | 'camDown'

/** Input joystick HP (x kanan, y maju, -1..1). Ditulis TouchControls, dibaca PlayerController tiap frame. */
export const touchInput = { x: 0, y: 0 }

export const isTouchDevice = () => window.matchMedia('(pointer: coarse)').matches
