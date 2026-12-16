import React from 'react';
import { ContactShadows, Environment, Grid, Lightformer } from '@react-three/drei';
import { useViewportStore } from '@/stores/useViewportStore';

export const StagingLights: React.FC = () => {
  const showGrid = useViewportStore((s) => s.showGrid);

  return (
    <>
      <ambientLight intensity={0.22} />

      {/* Key Light */}
      <directionalLight
        position={[3.5, 4.5, 4.0]}
        intensity={2.1}
        color="#ffffff"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={16}
        shadow-camera-left={-2.5}
        shadow-camera-right={2.5}
        shadow-camera-top={2.5}
        shadow-camera-bottom={-2.5}
        shadow-bias={-0.0002}
      />

      {/* Fill Light */}
      <directionalLight
        position={[-3.2, 1.5, 2.5]}
        intensity={0.75}
        color="#d8dcff"
      />

      {/* Rim Light */}
      <directionalLight
        position={[-1.5, 2.5, -3.5]}
        intensity={1.35}
        color="#c084fc"
      />

      {/* Procedural Studio IBL Environment (offline, zero external HDRI needed) */}
      <Environment resolution={256}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer
            form="rect"
            intensity={3}
            position={[0, 4, -2]}
            scale={[6, 3, 1]}
            color="#ffffff"
          />
          <Lightformer
            form="rect"
            intensity={2.2}
            position={[-4, 1, 1]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[5, 2.5, 1]}
            color="#e2e8ff"
          />
          <Lightformer
            form="rect"
            intensity={1.8}
            position={[4, 0.5, 1]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={[5, 2.5, 1]}
            color="#d8b4fe"
          />
          <Lightformer
            form="ring"
            intensity={1.2}
            position={[0, -3, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={4}
            color="#4c1d95"
          />
        </group>
      </Environment>

      {/* Floor Contact Shadow Catcher */}
      <ContactShadows
        position={[0, -0.92, 0]}
        opacity={0.48}
        scale={6}
        blur={2.4}
        far={2.5}
      />

      {/* Optional Studio Floor Grid */}
      {showGrid && (
        <Grid
          position={[0, -0.925, 0]}
          args={[14, 14]}
          cellSize={0.25}
          cellThickness={0.5}
          cellColor="#20202e"
          sectionSize={1}
          sectionThickness={1}
          sectionColor="#323248"
          fadeDistance={9}
          fadeStrength={1.5}
          infiniteGrid
        />
      )}
    </>
  );
};
