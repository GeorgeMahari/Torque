import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { NeutralToneMapping, type Group } from 'three'
import { brand } from '../content'
import { createCaliper, createDisc, dispose, heroView, light } from './brake'

function Brake({ onReady, onCompiled }: { onReady: () => void; onCompiled: () => void }) {
  const stage = useRef<Group>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const motion = useRef({ speed: 0, scrollY: 0, frames: 0 })
  const { gl, scene, camera } = useThree()
  const { disc, caliper } = useMemo(() => {
    const d = createDisc()
    d.rotation.z = heroView.spin
    return { disc: d, caliper: createCaliper(brand.colors.accent, brand.colors.onAccent, brand.name) }
  }, [])

  useEffect(() => {
    motion.current.scrollY = scrollY
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') pointer.current = { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 }
    }
    addEventListener('pointermove', move, { passive: true })
    return () => {
      removeEventListener('pointermove', move)
      dispose(disc)
      dispose(caliper)
    }
  }, [disc, caliper])

  // Compile shaders off the main thread, then start drawing.
  useEffect(() => {
    let current = true
    void gl.compileAsync(scene, camera).then(() => { if (current) onCompiled() })
    return () => { current = false }
  }, [gl, scene, camera, onCompiled])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const now = motion.current
    // Scrolling spins the disc like a wheel under braking: quick to start, slower to settle.
    const pushed = (scrollY - now.scrollY) * 0.09
    now.scrollY = scrollY
    now.speed += (pushed - now.speed) * (Math.abs(pushed) > Math.abs(now.speed) ? 0.25 : 1 - Math.exp(-dt * 2.2))
    disc.rotation.z -= (0.14 + now.speed) * dt
    if (stage.current) {
      const ease = 1 - Math.exp(-dt * 4)
      const { rotation } = stage.current
      rotation.x += (heroView.tilt[0] + pointer.current.y * 0.16 - rotation.x) * ease
      rotation.y += (heroView.tilt[1] + pointer.current.x * 0.24 - rotation.y) * ease
    }
    if (++now.frames === 2) onReady()
  })

  return (
    <group ref={stage} rotation={[heroView.tilt[0], heroView.tilt[1], 0]}>
      <primitive object={disc} />
      <primitive object={caliper} />
    </group>
  )
}

export default function HeroScene({ active, onReady }: { active: boolean; onReady: () => void }) {
  const [compiled, setCompiled] = useState(false)
  const onCompiled = useCallback(() => setCompiled(true), [])
  return (
    <Canvas
      aria-hidden="true" dpr={[1, 1.75]} frameloop={active && compiled ? 'always' : 'never'}
      camera={{ fov: heroView.fov, position: [...heroView.position] }} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', toneMapping: NeutralToneMapping }}
      onCreated={({ gl, scene }) => light(gl, scene)}
    >
      <Brake onReady={onReady} onCompiled={onCompiled} />
    </Canvas>
  )
}
