export const keyMap = [
  // panah = jalan, WASD = kamera (preferensi user; E tetap bebas untuk interaksi)
  { name: 'forward', keys: ['ArrowUp'] },
  { name: 'back', keys: ['ArrowDown'] },
  { name: 'left', keys: ['ArrowLeft'] },
  { name: 'right', keys: ['ArrowRight'] },
  { name: 'run', keys: ['ShiftLeft', 'ShiftRight'] },
  { name: 'jump', keys: ['Space'] },
  { name: 'camLeft', keys: ['KeyA'] },
  { name: 'camRight', keys: ['KeyD'] },
  { name: 'camUp', keys: ['KeyW'] },
  { name: 'camDown', keys: ['KeyS'] },
]
export type Control = 'forward' | 'back' | 'left' | 'right' | 'run' | 'jump' | 'camLeft' | 'camRight' | 'camUp' | 'camDown'

/** Input joystick HP (x kanan, y maju, -1..1). Ditulis TouchControls, dibaca PlayerController tiap frame. */
export const touchInput = { x: 0, y: 0, jump: false } // jump: ketuk dua kali area kanan (HP), dipakai sekali oleh PlayerController

export const isTouchDevice = () => window.matchMedia('(pointer: coarse)').matches
