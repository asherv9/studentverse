import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sparkles, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

function DataSphere({ scrollRef, reducedMotion }) {
  const groupRef = useRef();
  const outerRingRef = useRef();
  const innerRingRef = useRef();
  const nodesRef = useRef();

  const satelliteNodes = useMemo(() => {
    const items = [];
    const count = 10;
    for (let i = 0; i < count; i += 1) {
      const phi = Math.acos(-1 + (2 * i) / count);
      const theta = Math.sqrt(count * Math.PI) * phi;
      const radius = 2.05;
      items.push({
        position: [
          radius * Math.cos(theta) * Math.sin(phi),
          radius * Math.sin(theta) * Math.sin(phi),
          radius * Math.cos(phi),
        ],
        color: i % 2 === 0 ? '#22d3ee' : '#a855f7',
        size: i % 3 === 0 ? 0.08 : 0.055,
      });
    }
    return items;
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const scroll = scrollRef?.current || 0;
    const elapsed = state.clock.getElapsedTime();

    if (!reducedMotion) {
      groupRef.current.rotation.y += delta * 0.18;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        scroll * Math.PI * 0.65 + Math.sin(elapsed * 0.35) * 0.12,
        0.06
      );
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        scroll * 0.4,
        0.06
      );
      const targetScale = 1 + Math.min(scroll, 0.5) * 0.25;
      groupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, 0.06)
      );
    } else {
      groupRef.current.rotation.y = scroll * Math.PI * 0.5;
    }

    if (outerRingRef.current && !reducedMotion) {
      outerRingRef.current.rotation.z += delta * 0.25;
      outerRingRef.current.rotation.x = Math.PI / 3 + scroll * 0.5;
    }

    if (innerRingRef.current && !reducedMotion) {
      innerRingRef.current.rotation.y -= delta * 0.32;
      innerRingRef.current.rotation.z = -Math.PI / 4 - scroll * 0.4;
    }

    if (nodesRef.current && !reducedMotion) {
      nodesRef.current.rotation.y -= delta * 0.12;
    }
  });

  return (
    <Float
      speed={reducedMotion ? 0 : 1.6}
      rotationIntensity={reducedMotion ? 0 : 0.35}
      floatIntensity={reducedMotion ? 0 : 0.6}
    >
      <group ref={groupRef}>
        {/* Glowing Core */}
        <mesh>
          <sphereGeometry args={[1.15, 48, 48]} />
          <MeshDistortMaterial
            color="#0ea5e9"
            emissive="#3b82f6"
            emissiveIntensity={0.45}
            roughness={0.18}
            metalness={0.85}
            distort={reducedMotion ? 0 : 0.26}
            speed={reducedMotion ? 0 : 2.1}
          />
        </mesh>

        {/* Connected Mesh Shell */}
        <mesh>
          <icosahedronGeometry args={[1.55, 2]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={0.35}
            wireframe
            transparent
            opacity={0.32}
          />
        </mesh>

        {/* Orbital Data Rings */}
        <mesh ref={outerRingRef} rotation={[Math.PI / 3, 0.2, 0]}>
          <torusGeometry args={[2.15, 0.018, 16, 120]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#22d3ee"
            emissiveIntensity={0.9}
            transparent
            opacity={0.7}
          />
        </mesh>

        <mesh ref={innerRingRef} rotation={[-Math.PI / 4, 0.5, 0]}>
          <torusGeometry args={[1.85, 0.015, 16, 100]} />
          <meshStandardMaterial
            color="#c084fc"
            emissive="#a855f7"
            emissiveIntensity={0.95}
            transparent
            opacity={0.65}
          />
        </mesh>

        {/* Orbiting Student Data Nodes */}
        <group ref={nodesRef}>
          {satelliteNodes.map((node, idx) => (
            <mesh key={idx} position={node.position}>
              <sphereGeometry args={[node.size, 16, 16]} />
              <meshStandardMaterial
                color={node.color}
                emissive={node.color}
                emissiveIntensity={1.2}
              />
            </mesh>
          ))}
        </group>

        {!reducedMotion && (
          <Sparkles
            count={65}
            scale={5.2}
            size={2.2}
            speed={0.35}
            opacity={0.65}
            color="#67e8f9"
          />
        )}
      </group>
    </Float>
  );
}

export default function HeroSphereCanvas({ scrollRef, reducedMotion = false }) {
  return (
    <div className="relative h-[380px] sm:h-[460px] lg:h-[540px] w-full">
      <div className="pointer-events-none absolute inset-10 rounded-full bg-gradient-to-tr from-cyan-500/20 via-blue-600/15 to-purple-600/25 blur-3xl" />
      <Canvas
        camera={{ position: [0, 0, 5.6], fov: 45 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.65} />
        <directionalLight position={[4, 4, 5]} intensity={1.8} color="#67e8f9" />
        <pointLight position={[-4, -3, 3]} intensity={1.6} color="#a855f7" />
        <pointLight position={[0, 3, -4]} intensity={1.2} color="#3b82f6" />
        <DataSphere scrollRef={scrollRef} reducedMotion={reducedMotion} />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          rotateSpeed={0.5}
          autoRotate={!reducedMotion}
          autoRotateSpeed={0.5}
        />
      </Canvas>
    </div>
  );
}
