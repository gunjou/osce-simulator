export const keyMap = [
  { name: 'forward', keys: ['KeyW', 'ArrowUp'] },
  { name: 'back', keys: ['KeyS', 'ArrowDown'] },
  { name: 'left', keys: ['KeyA', 'ArrowLeft'] },
  { name: 'right', keys: ['KeyD', 'ArrowRight'] },
  { name: 'run', keys: ['ShiftLeft', 'ShiftRight'] },
]
export type Control = 'forward' | 'back' | 'left' | 'right' | 'run'

/** Input joystick HP (x kanan, y maju, -1..1). Ditulis TouchControls, dibaca PlayerController tiap frame. */
export const touchInput = { x: 0, y: 0 }

export const isTouchDevice = () => window.matchMedia('(pointer: coarse)').matches
