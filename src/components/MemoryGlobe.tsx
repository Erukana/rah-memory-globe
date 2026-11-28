import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Image as DreiImage, OrbitControls, Sparkles, Stars } from '@react-three/drei'
import * as THREE from 'three'
import type { Memory } from '../types/memory'
import { assetUrl, fibonacciSphere } from '../utils/globe'

interface MemoryGlobeProps {
  memories: Memory[]
  activeIds: Set<string>
  selectedId?: string
  paused: boolean
  reducedMotion: boolean
  assembled: boolean
  onSelect: (memory: Memory) => void
  onInteractionChange: (interacting: boolean) => void
}

interface TileProps {
  memory: Memory
  position: [number, number, number]
  index: number
  active: boolean
  selected: boolean
  reducedMotion: boolean
  assembled: boolean
  tileWidth: number
  onHover: (title?: string) => void
  onSelect: (memory: Memory) => void
}

function MemoryTile({ memory, position, index, active, selected, reducedMotion, assembled, tileWidth, onHover, onSelect }: TileProps) {
  const group = useRef<THREE.Group>(null)
  const target = useMemo(() => new THREE.Vector3(...position), [position])
  const start = useMemo(() => {
    const direction = new THREE.Vector3(
      Math.sin(index * 12.31),
      Math.cos(index * 7.17),
      Math.sin(index * 3.77 + 1),
    ).normalize()
    return direction.multiplyScalar(11 + (index % 5))
  }, [index])
  const [hovered, setHovered] = useState(false)
  const opacity = active ? 1 : 0.12
  const quaternion = useMemo(() => {
    const matrix = new THREE.Matrix4().lookAt(target, new THREE.Vector3(), new THREE.Vector3(0, 1, 0))
    return new THREE.Quaternion().setFromRotationMatrix(matrix)
  }, [target])
  const destination = useMemo(() => new THREE.Vector3(), [])
  const scale = useMemo(() => new THREE.Vector3(), [])

  useFrame((_, delta) => {
    if (!group.current) return
    destination.copy(assembled || reducedMotion ? target : start)
    if (selected) destination.multiplyScalar(1.08)
    const factor = reducedMotion ? 1 : 1 - Math.exp(-delta * (2.3 + (index % 7) * 0.18))
    group.current.position.lerp(destination, factor)
    const desiredScale = selected ? 1.25 : hovered && active ? 1.10 : active ? 1 : 0.94
    group.current.scale.lerp(scale.setScalar(desiredScale), factor)
  })

  return (
    <group
      ref={group}
      position={reducedMotion ? target : start}
      quaternion={quaternion}
      onClick={(event) => {
        if (active && event.delta < 6) {
          event.stopPropagation()
          onSelect(memory)
        }
      }}
      onPointerEnter={(event) => {
        event.stopPropagation()
        if (active) {
          setHovered(true)
          onHover(memory.title)
        }
      }}
      onPointerLeave={() => {
        setHovered(false)
        onHover()
      }}
    >
      <mesh position={[0, 0, -0.035]}>
        <planeGeometry args={[tileWidth + 0.075, tileWidth * 0.72 + 0.075]} />
        <meshBasicMaterial
          color={memory.tribute || selected ? '#ffcc00' : '#d4af37'}
          transparent
          opacity={selected || memory.tribute ? opacity : opacity * 0.62}
          toneMapped={false}
        />
      </mesh>
      <DreiImage
        url={assetUrl(memory.image)}
        scale={[tileWidth, tileWidth * 0.72]}
        transparent
        opacity={opacity}
        toneMapped={false}
      />
    </group>
  )
}

function GlobeScene({ memories, activeIds, selectedId, paused, reducedMotion, assembled, onSelect, onInteractionChange, onHover }: MemoryGlobeProps & { onHover: (title?: string) => void }) {
  const positions = useMemo(() => fibonacciSphere(memories.length), [memories.length])
  const resumeTimer = useRef<number | undefined>(undefined)
  const globe = useRef<THREE.Group>(null)
  const targetRotation = useRef(new THREE.Quaternion())
  const { camera, size } = useThree()
  const compact = size.width < 650
  const tileWidth = Math.min(2.2, 13.4 / Math.sqrt(Math.max(memories.length, 1)))
  const connections = useMemo(() => {
    const vertices: number[] = []
    const points = positions.map((point) => new THREE.Vector3(...point))
    points.forEach((point, index) => {
      const peers = points
        .map((candidate, peer) => ({ candidate, peer, distance: point.distanceToSquared(candidate) }))
        .filter(({ peer }) => peer !== index)
        .sort((first, second) => first.distance - second.distance)
        .slice(0, 4)
      for (const { candidate, peer } of peers) {
        if (peer <= index) continue
        const crest = point.clone().add(candidate).setLength(4.39)
        vertices.push(...point.toArray(), ...crest.toArray(), ...crest.toArray(), ...candidate.toArray())
      }
    })
    return new Float32Array(vertices)
  }, [positions])

  useEffect(() => {
    if (!globe.current || !selectedId) return
    const index = memories.findIndex((memory) => memory.id === selectedId)
    if (index < 0) return
    const current = new THREE.Vector3(...positions[index]).normalize().applyQuaternion(globe.current.quaternion)
    const foreground = camera.position.clone().normalize()
    if (!compact) {
      const cameraRight = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion)
      foreground.addScaledVector(cameraRight, -0.22).normalize()
    }
    targetRotation.current.setFromUnitVectors(current, foreground).multiply(globe.current.quaternion)
  }, [camera, compact, memories, positions, selectedId])

  useEffect(() => {
    camera.position.setLength(compact ? 19 : 13.5)
  }, [camera, compact])

  useEffect(() => () => window.clearTimeout(resumeTimer.current), [])

  useFrame((_, delta) => {
    if (selectedId && globe.current) {
      globe.current.quaternion.slerp(targetRotation.current, reducedMotion ? 1 : 1 - Math.exp(-delta * 4))
    }
  })

  function endInteraction() {
    window.clearTimeout(resumeTimer.current)
    resumeTimer.current = window.setTimeout(() => onInteractionChange(false), 2600)
  }

  return (
    <>
      <fog attach="fog" args={['#080d1a', 14, 38]} />
      <Stars radius={45} depth={40} count={reducedMotion ? 900 : 1800} factor={3} saturation={0.25} fade speed={reducedMotion ? 0 : 0.35} />
      <Sparkles count={reducedMotion ? 25 : 80} scale={12} size={2.3} speed={reducedMotion ? 0 : 0.22} color="#ffcc00" />
      <group ref={globe}>
        {assembled && (
          <>
            <mesh>
              <sphereGeometry args={[4.18, 36, 24]} />
              <meshBasicMaterial color="#141b2b" toneMapped={false} />
            </mesh>
            <lineSegments>
              <bufferGeometry>
                <bufferAttribute attach="attributes-position" args={[connections, 3]} />
              </bufferGeometry>
              <lineBasicMaterial color="#d4af37" transparent opacity={0.24} />
            </lineSegments>
          </>
        )}
        {memories.map((memory, index) => (
          <MemoryTile
            key={memory.id}
            memory={memory}
            index={index}
            position={positions[index]}
            active={activeIds.has(memory.id)}
            selected={selectedId === memory.id}
            reducedMotion={reducedMotion}
            assembled={assembled}
            tileWidth={tileWidth}
            onHover={onHover}
            onSelect={onSelect}
          />
        ))}
      </group>
      <OrbitControls
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        minDistance={7.8}
        maxDistance={23}
        rotateSpeed={0.55}
        zoomSpeed={0.75}
        autoRotate={assembled && !paused && !selectedId && !reducedMotion}
        autoRotateSpeed={0.32}
        onStart={() => {
          window.clearTimeout(resumeTimer.current)
          onInteractionChange(true)
        }}
        onEnd={endInteraction}
      />
    </>
  )
}

export function MemoryGlobe(props: MemoryGlobeProps) {
  const [hovered, setHovered] = useState<string>()
  return (
    <section className={hovered ? 'globe-stage has-hover' : 'globe-stage'} aria-label="Interactive three-dimensional memory globe">
      <Suspense fallback={<p className="globe-loading" role="status">Gathering the memories…</p>}>
        <Canvas camera={{ position: [0, 0, 13.5], fov: 43 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }}>
          <GlobeScene {...props} onHover={setHovered} />
        </Canvas>
      </Suspense>
      <div className="globe-vignette" aria-hidden="true" />
      <p className="globe-hint">{hovered ?? 'Drag to turn · Scroll or pinch to zoom'}</p>
    </section>
  )
}
