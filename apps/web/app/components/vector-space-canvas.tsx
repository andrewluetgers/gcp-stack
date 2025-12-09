"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const PARTICLE_COUNT = 2000;
const SPACE_SIZE = 30;
const WAVE_SPEED = 0.3;
const CAMERA_SPEED = 0.15;

function Particles() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const timeRef = useRef(0);

  // Generate random particle positions in 3D space
  const particles = useMemo(() => {
    const positions: [number, number, number][] = [];
    const phases: number[] = [];
    const speeds: number[] = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      positions.push([
        (Math.random() - 0.5) * SPACE_SIZE * 2,
        (Math.random() - 0.5) * SPACE_SIZE,
        (Math.random() - 0.5) * SPACE_SIZE * 2,
      ]);
      phases.push(Math.random() * Math.PI * 2);
      speeds.push(0.5 + Math.random() * 1.5);
    }

    return { positions, phases, speeds };
  }, []);

  // Pre-create objects for animation
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const baseColor = useMemo(() => new THREE.Color(), []);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    timeRef.current += delta;
    const time = timeRef.current;

    // Move camera through space
    const cameraZ = Math.sin(time * CAMERA_SPEED) * 8;
    const cameraX = Math.cos(time * CAMERA_SPEED * 0.7) * 5;
    state.camera.position.z = 15 + cameraZ;
    state.camera.position.x = cameraX;
    state.camera.lookAt(0, 0, 0);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const [baseX, baseY, baseZ] = particles.positions[i];
      const phase = particles.phases[i];
      const speed = particles.speeds[i];

      // Wave motion
      const waveOffset = Math.sin(time * WAVE_SPEED * speed + phase) * 2;
      const waveOffsetY =
        Math.cos(time * WAVE_SPEED * speed * 0.8 + phase) * 1.5;

      // Position with wave effect
      dummy.position.set(baseX + waveOffset * 0.5, baseY + waveOffsetY, baseZ);

      // Distance from camera for depth-based sizing
      const distFromCamera = dummy.position.distanceTo(state.camera.position);
      const normalizedDist = Math.min(distFromCamera / 40, 1);

      // Size varies with distance and wave
      const baseScale = 0.08 + Math.sin(time * speed + phase) * 0.03;
      const depthScale = 1 - normalizedDist * 0.6;
      dummy.scale.setScalar(baseScale * depthScale);

      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);

      // Iridescent color based on position and time
      const hue =
        (0.5 +
          Math.sin(baseX * 0.1 + time * 0.2) * 0.15 +
          Math.cos(baseZ * 0.1 + time * 0.15) * 0.15 +
          normalizedDist * 0.2) %
        1;
      const saturation = 0.7 + Math.sin(time + phase) * 0.2;
      const lightness = 0.5 + (1 - normalizedDist) * 0.3;

      baseColor.setHSL(hue, saturation, lightness);
      meshRef.current.setColorAt(i, baseColor);
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, PARTICLE_COUNT]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial transparent opacity={0.9} toneMapped={false} />
    </instancedMesh>
  );
}

function GlowParticles() {
  const pointsRef = useRef<THREE.Points>(null);
  const timeRef = useRef(0);

  const { positions, colors, sizes, phases } = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    const sizes = new Float32Array(PARTICLE_COUNT);
    const phases = new Float32Array(PARTICLE_COUNT);

    const color = new THREE.Color();

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;

      positions[i3] = (Math.random() - 0.5) * SPACE_SIZE * 2;
      positions[i3 + 1] = (Math.random() - 0.5) * SPACE_SIZE;
      positions[i3 + 2] = (Math.random() - 0.5) * SPACE_SIZE * 2;

      // Initial iridescent colors
      const hue = Math.random();
      color.setHSL(hue, 0.8, 0.6);
      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;

      sizes[i] = 2 + Math.random() * 4;
      phases[i] = Math.random() * Math.PI * 2;
    }

    return { positions, colors, sizes, phases };
  }, []);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;

    timeRef.current += delta;
    const time = timeRef.current;

    const posAttr = pointsRef.current.geometry.attributes
      .position as THREE.BufferAttribute;
    const colorAttr = pointsRef.current.geometry.attributes
      .color as THREE.BufferAttribute;
    const sizeAttr = pointsRef.current.geometry.attributes
      .size as THREE.BufferAttribute;

    const color = new THREE.Color();

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const phase = phases[i];

      // Wave motion
      const baseX = positions[i3];
      const baseY = positions[i3 + 1];
      const baseZ = positions[i3 + 2];

      posAttr.array[i3] =
        baseX + Math.sin(time * WAVE_SPEED + phase + baseZ * 0.1) * 2;
      posAttr.array[i3 + 1] =
        baseY + Math.cos(time * WAVE_SPEED * 0.8 + phase + baseX * 0.1) * 1.5;
      posAttr.array[i3 + 2] =
        baseZ + Math.sin(time * WAVE_SPEED * 0.6 + phase) * 1;

      // Iridescent shifting colors
      const hue =
        (0.55 +
          Math.sin(baseX * 0.05 + time * 0.3) * 0.2 +
          Math.cos(baseZ * 0.05 + time * 0.2) * 0.2) %
        1;

      color.setHSL(hue, 0.85, 0.65);
      colorAttr.array[i3] = color.r;
      colorAttr.array[i3 + 1] = color.g;
      colorAttr.array[i3 + 2] = color.b;

      // Pulsing size
      sizeAttr.array[i] = sizes[i] * (0.8 + Math.sin(time * 2 + phase) * 0.4);
    }

    posAttr.needsUpdate = true;
    colorAttr.needsUpdate = true;
    sizeAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={PARTICLE_COUNT}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={PARTICLE_COUNT}
          array={colors}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-size"
          count={PARTICLE_COUNT}
          array={sizes}
          itemSize={1}
        />
      </bufferGeometry>
      <pointsMaterial
        size={3}
        transparent
        opacity={0.6}
        vertexColors
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

function Scene() {
  return (
    <>
      <color attach="background" args={["#050510"]} />
      <fog attach="fog" args={["#050510", 15, 50]} />
      <ambientLight intensity={0.5} />
      <Particles />
      <GlowParticles />
    </>
  );
}

export function VectorSpaceCanvas() {
  return (
    <div className="w-full h-[500px] relative overflow-hidden">
      <Canvas
        camera={{ position: [0, 0, 20], fov: 60 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: false }}
      >
        <Scene />
      </Canvas>
      {/* Gradient overlay for smooth transition to page content */}
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background to-transparent pointer-events-none" />
    </div>
  );
}
