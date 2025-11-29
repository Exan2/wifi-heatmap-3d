"use client"

import { useRef } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { OrbitControls, PerspectiveCamera, Text } from "@react-three/drei"
import * as THREE from "three"
import { useSignalStore } from "@/lib/store"
import { getSignalColor } from "@/lib/mock-signal"

// --- Constants ---
const WALL_HEIGHT = 2.5
const WALL_THICKNESS = 0.2

// --- Components ---

function WallSegment({
  start,
  end,
  height = WALL_HEIGHT,
  thickness = WALL_THICKNESS,
}: {
  start: [number, number]
  end: [number, number]
  height?: number
  thickness?: number
}) {
  const dx = end[0] - start[0]
  const dz = end[1] - start[1]
  const length = Math.sqrt(dx * dx + dz * dz)
  const angle = Math.atan2(dz, dx)
  const midX = (start[0] + end[0]) / 2
  const midZ = (start[1] + end[1]) / 2

  return (
    <mesh position={[midX, height / 2, midZ]} rotation={[0, -angle, 0]}>
      <boxGeometry args={[length, height, thickness]} />
      <meshStandardMaterial color="#e0e0e0" />
    </mesh>
  )
}

function Floor({ width, depth }: { width: number; depth: number }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
      <planeGeometry args={[width, depth]} />
      <meshStandardMaterial color="#f5f5f5" roughness={0.8} />
    </mesh>
  )
}

function RoomLabel({ text, position }: { text: string; position: [number, number, number] }) {
  return (
    <Text
      position={[position[0], 0.1, position[2]]}
      rotation={[-Math.PI / 2, 0, 0]}
      fontSize={0.5}
      color="#333333"
      anchorX="center"
      anchorY="middle"
    >
      {text}
    </Text>
  )
}

// Placeholder Door component to ensure syntactical correctness
function Door({
  position,
  rotation,
  width,
  height = WALL_HEIGHT,
  thickness = WALL_THICKNESS,
  isOpen,
}: {
  position: [number, number, number]
  rotation: [number, number, number]
  width: number
  height?: number
  thickness?: number
  isOpen?: boolean
}) {
  // For simplicity, a door is just a thin box.
  // isOpen is ignored for this basic placeholder.
  return (
    <mesh position={position} rotation={rotation}>
      <boxGeometry args={[width, height, thickness]} />
      <meshStandardMaterial color="#8B4513" /> {/* Brown color for door */}
    </mesh>
  )
}

function HouseLayout() {
  return (
    <group>
      <Floor width={22} depth={14} />

      {/* --- OUTER WALLS --- */}
      {/* Top Wall: Room 2, VC, Bath */}
      <WallSegment start={[-10, -6]} end={[-2, -6]} />
      {/* House Door Gap: -2 to -0.5 */}
      {/* Top Wall: Kitchen, Balcony */}
      <WallSegment start={[-0.5, -6]} end={[10, -6]} />

      {/* Bottom Wall */}
      <WallSegment start={[-10, 6]} end={[10, 6]} />
      {/* Left Wall */}
      <WallSegment start={[-10, -6]} end={[-10, 6]} />
      {/* Right Wall */}
      <WallSegment start={[10, -6]} end={[10, 6]} />

      {/* House Door (Angled Inwards) */}
      <Door position={[-1.25, 0, -5.5]} rotation={[0, -Math.PI / 6, 0]} width={1.5} isOpen={false} />


      {/* --- TOP ROW ROOMS --- */}

      {/* ROOM 2 (Top Left) */}
      {/* Right Wall */}
      <WallSegment start={[-6, -6]} end={[-6, -1.5]} />
      {/* Bottom Wall */}
      <WallSegment start={[-10, 0]} end={[-7.5, 0]} />
      {/* Door (Angled Bottom-Right) */}
      {/* Connects (-7.5, 0) to (-6, -1.5) */}
      {/* This segment defines the angled opening, not a solid wall. */}
      {/* If it were a wall, it would block the path. */}
      {/* As per "delete the door please let only the space", this is a gap. */}
      {/* So, no WallSegment here, just the space defined by the adjacent walls. */}

      {/* VC (Top Middle-Left) */}
      {/* Right Wall */}
      <WallSegment start={[-4.5, -6]} end={[-4.5, -1.5]} />
      {/* Bottom Wall (Angled) */}
      {/* Door is angled. Let's say from (-5.5, -1.5) to (-4.5, -0.5). */}
      {/* Just leave a gap. */}

      {/* BATHROOM (Top Middle) */}
      {/* Right Wall */}
      <WallSegment start={[-2, -6]} end={[-2, -2]} />
      {/* Bottom Wall */}
      <WallSegment start={[-4.5, -2]} end={[-3, -2]} />
      <WallSegment start={[-2, -2]} end={[-2.2, -2]} />
      {/* Gap in middle */}

      {/* KITCHEN (Top Right) */}
      {/* Re-doing Top Wall for Kitchen */}
      {/* Top Wall: [-0.5, -6] to [10, -6] -> Break at Kitchen Corner */}
      {/* Segment 1: [-0.5, -6] to [1, -6] (already defined in outer walls) */}
      {/* Segment 2: [2.5, -6] to [10, -6] (already defined in outer walls) */}
      {/* Kitchen Left Wall */}
      <WallSegment start={[1, -4.5]} end={[1, 0]} />
      {/* Kitchen Door (Angled): [1, -4.5] to [2.5, -6] */}
      {/* This segment defines the angled opening, not a solid wall. */}
      {/* So, no WallSegment here, just the space defined by the adjacent walls. */}

      {/* Kitchen Bottom Wall */}
      <WallSegment start={[1, 0]} end={[8, 0]} />

      {/* BALCONY (Far Right) */}
      {/* Divider Wall */}
      <WallSegment start={[8, -6]} end={[8, -1.5]} />
      <WallSegment start={[8, -0.5]} end={[8, 0]} />


      {/* --- BOTTOM ROW ROOMS --- */}

      {/* ROOM 1 (Bottom Left) */}
      {/* Top Wall */}
      <WallSegment start={[-10, 0]} end={[-4.5, 0]} />
      {/* Divider Wall (Vertical) */}
      <WallSegment start={[-3, 1.5]} end={[-3, 6]} />
      {/* Door (Angled Top-Right) */}
      {/* Connects (-4.5, 0) to (-3, 1.5) */}
      {/* Gap */}

      {/* SALON (Bottom Right) */}
      {/* Top Wall */}
      <WallSegment start={[-1.5, 0]} end={[10, 0]} />
      {/* Door (Angled Top-Left) */}
      {/* Connects (-3, 1.5) to (-1.5, 0) */}
      {/* Gap */}


      {/* --- LABELS --- */}
      <RoomLabel text="ROOM 2" position={[-8, 0, -3]} />
      <RoomLabel text="VC" position={[-5.25, 0, -3.5]} />
      <RoomLabel text="BATHROOM" position={[-3.25, 0, -4]} />
      <RoomLabel text="KITCHEN" position={[4.5, 0, -3]} />
      <RoomLabel text="BALCONY" position={[9, 0, -3]} />
      <RoomLabel text="ROOM 1" position={[-6.5, 0, 3]} />
      <RoomLabel text="SALON" position={[3.5, 0, 3]} />
      <RoomLabel text="HOUSE DOOR" position={[-1.25, 0, -4.5]} />

    </group>
  )
}

function SignalDot() {
  const dotRef = useRef<THREE.Mesh>(null)
  const currentSignal = useSignalStore((state) => state.currentSignal)

  useFrame(() => {
    if (!currentSignal || !dotRef.current) return

    // Map 0-30 to -10..10
    const targetX = ((currentSignal.x / 30) * 20 - 10)
    // Map 0-20 to -6..6
    const targetZ = ((currentSignal.y / 20) * 12 - 6)

    dotRef.current.position.x += (targetX - dotRef.current.position.x) * 0.1
    dotRef.current.position.z += (targetZ - dotRef.current.position.z) * 0.1
    dotRef.current.position.y = 1.0
  })

  if (!currentSignal) return null

  const color = getSignalColor(currentSignal.dBm)

  return (
    <mesh ref={dotRef} position={[0, 1, 0]}>
      <sphereGeometry args={[0.3, 16, 16]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.8} />
      <pointLight color={color} intensity={0.5} distance={3} />
    </mesh>
  )
}

function Lights() {
  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 15, 10]} intensity={0.8} castShadow />
      <pointLight position={[-5, 4, -2]} intensity={0.5} />
      <pointLight position={[5, 4, 2]} intensity={0.5} />
    </>
  )
}

export function HouseScene() {
  return (
    <Canvas className="w-full h-full" gl={{ antialias: true }} style={{ background: "#1a1a2e" }} shadows>
      <PerspectiveCamera makeDefault position={[0, 15, 10]} fov={60} />
      <Lights />
      <HouseLayout />
      <SignalDot />
      <OrbitControls
        minPolarAngle={0}
        maxPolarAngle={Math.PI / 2.2}
        maxDistance={30}
      />
      <gridHelper args={[30, 30]} position={[0, -0.02, 0]} />
    </Canvas>
  )
}
