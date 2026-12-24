
"use client";

import { Suspense, useEffect, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import {
  Float,
  useAnimations,
  useGLTF,
} from "@react-three/drei";
import * as THREE from "three";

function RobotModel() {
  const group = useRef<THREE.Group>(null);

  const { scene, animations } = useGLTF(
    "/models/interview-robot.glb"
  );

  const { actions } = useAnimations(animations, group);

  // Play the first animation included in the GLB.
  useEffect(() => {
    const firstAction = Object.values(actions).find(
      (action) => action !== null && action !== undefined
    );

    if (!firstAction) return;

    firstAction.reset().fadeIn(0.5).play();

    return () => {
      firstAction.fadeOut(0.3);
    };
  }, [actions]);

  return (
    <Float
      speed={1.5}
      rotationIntensity={0.08}
      floatIntensity={0.18}
    >
      <group ref={group} dispose={null}>
        <primitive
          object={scene}
          scale={1.5}
          position={[0, -1.2, 0]}
        />
      </group>
    </Float>
  );
}

export default function HeroRobot3D() {
  return (
    <div className="relative h-full min-h-[480px] w-full">
      <Canvas
        camera={{
          position: [0, 0, 5],
          fov: 35,
        }}
        dpr={[1, 1.75]}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        }}
      >
        <ambientLight intensity={1.4} />

        <directionalLight
          position={[3, 4, 5]}
          intensity={2.5}
        />

        <pointLight
          position={[-3, 1, 2]}
          color="#00FF88"
          intensity={35}
          distance={8}
        />

        <pointLight
          position={[3, 0, -2]}
          color="#3478FF"
          intensity={30}
          distance={8}
        />

        <Suspense fallback={null}>
          <RobotModel />
        </Suspense>
      </Canvas>
    </div>
  );
}

useGLTF.preload("/models/interview-robot.glb");
