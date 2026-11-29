/// <reference types="node" />
// Jalankan: node src/features/osce/engine/rig.check.ts
import assert from 'node:assert/strict'
import { armDir, moveDir, nextArm } from './rig.ts'

const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`)

// yaw 0: kamera di +Z, maju = -Z, kanan = +X
let [x, z] = moveDir(1, 0, 0); near(x, 0); near(z, -1)
;[x, z] = moveDir(0, 1, 0); near(x, 1); near(z, 0)
// diagonal tetap panjang 1
;[x, z] = moveDir(1, 1, 0.7); near(Math.hypot(x, z), 1)
// maju selalu berlawanan dengan arah lengan kamera
const yaw = 2.1; const [ax, , az] = armDir(yaw, 0); ;[x, z] = moveDir(1, 0, yaw); near(x, -ax); near(z, -az)
assert.deepEqual(moveDir(0, 0, 1), [0, 0])
// terhalang dinding di 1.0 -> langsung 0.8; bebas -> memanjang bertahap, tidak lewat desired
near(nextArm(4, 4, 1, 0.016), 0.8)
const a = nextArm(0.8, 4, null, 0.016); assert.ok(a > 0.8 && a < 4)
near(nextArm(3.9, 4, null, 1), 4)
// dinding terlalu dekat -> tidak kurang dari minArm
near(nextArm(4, 4, 0.1, 0.016), 0.4)
console.log('rig.check OK')

// gaya jalan
import { CLIP_SPEED, MOVE, approach, gaitFor } from './rig.ts'
assert.equal(gaitFor(0).motion, 'idle')
assert.equal(gaitFor(MOVE.walk).motion, 'walk')
assert.equal(gaitFor(MOVE.run).motion, 'run')
near(gaitFor(MOVE.walk).rate, MOVE.walk / CLIP_SPEED.walk)
assert.ok(gaitFor(0.5).rate >= 0.4) // mulai melangkah tidak membeku
// approach: tidak melewati target, makin dekat tiap langkah
const s1 = approach(0, 3, 10, 0.016); assert.ok(s1 > 0 && s1 < 3)
near(approach(0, 3, 10, 100), 3)
console.log('gait.check OK')

// kamera ikuti
import { armDir as arm2, followYaw } from './rig.ts'
// jalan ke +X (heading π/2): kamera menuju sisi -X (yaw -π/2), bertahap
const y1 = followYaw(-1.2, Math.PI / 2, 1, 0.016); assert.ok(y1 < -1.2 && y1 > -Math.PI / 2)
const yEnd = followYaw(-1.2, Math.PI / 2, 1, 100); near(arm2(yEnd, 0)[0], -1) // kamera di belakang (-X)
// berjalan ke arah kamera: tidak berputar
near(followYaw(0, 0, 1, 0.016), 0) // heading 0 (+Z), kamera di +Z => menghadap kamera
// diam = tidak berubah
near(followYaw(0.5, 2, 0, 0.016), 0.5)
console.log('follow.check OK')

import { rotateXZ } from './rig.ts'
{ const [x, z] = rotateXZ(1, 0, 90); near(x, 0); near(z, 1) }
{ const [x, z] = rotateXZ(0.6, 0.8, 37); near(Math.hypot(x, z), 1) } // panjang tetap
console.log('rotate.check OK')
