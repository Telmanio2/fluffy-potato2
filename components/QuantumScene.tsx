/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useRef, useState, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { MeshDistortMaterial, Sphere, Torus, Stars, Environment, Box, Icosahedron, Float } from '@react-three/drei';
import * as THREE from 'three';

interface BallProps {
  position: [number, number, number];
  color: string;
  scale?: number;
  radius?: number;
  id: number;
  otherBalls: React.MutableRefObject<THREE.Mesh[]>;
}

const PhysicsBall = ({ position: initialPos, color, scale = 1, radius = 1, id, otherBalls }: BallProps) => {
  const mesh = useRef<THREE.Mesh>(null!);
  const [active, setActive] = useState(false);
  const [hovered, setHover] = useState(false);
  
  // Physics state
  const velocity = useRef(new THREE.Vector3(0, 0, 0));
  const position = useRef(new THREE.Vector3(...initialPos));
  const currentStretch = useRef(0);
  
  const { viewport, camera } = useThree();

  useEffect(() => {
      if (otherBalls.current) {
          otherBalls.current[id] = mesh.current;
      }
  }, [id, otherBalls]);

  useFrame((state, delta) => {
    if (!mesh.current) return;

    // 1. Mouse Interaction (Drag force)
    if (active) {
        const vec = new THREE.Vector3(state.pointer.x, state.pointer.y, 0.5);
        vec.unproject(camera);
        const dir = vec.sub(camera.position).normalize();
        const distance = -camera.position.z / dir.z;
        const targetPos = camera.position.clone().add(dir.multiplyScalar(distance));
        
        // Spring force towards mouse
        const force = targetPos.sub(position.current).multiplyScalar(15); 
        velocity.current.add(force.multiplyScalar(delta));
        velocity.current.multiplyScalar(Math.max(0, 1 - 4 * delta));
    } else {
        // Idle float force
        const time = state.clock.getElapsedTime();
        const noise = new THREE.Vector3(
            Math.sin(time * 0.5 + id) * 0.5,
            Math.cos(time * 0.3 + id) * 0.5,
            0
        );
        velocity.current.add(noise.multiplyScalar(delta * 0.5));
        velocity.current.multiplyScalar(0.98);
    }

    // Clamp velocity to prevent explosions
    velocity.current.clampLength(0, 15);

    // 2. Apply Velocity
    position.current.add(velocity.current.clone().multiplyScalar(delta));

    // 3. Boundary Constraints
    const limitX = viewport.width / 2 - radius * scale;
    const limitY = viewport.height / 2 - radius * scale;
    
    if (position.current.x > limitX) { position.current.x = limitX; velocity.current.x *= -0.6; }
    if (position.current.x < -limitX) { position.current.x = -limitX; velocity.current.x *= -0.6; }
    
    if (position.current.y > limitY) { position.current.y = limitY; velocity.current.y *= -0.6; }
    if (position.current.y < -limitY) { position.current.y = -limitY; velocity.current.y *= -0.6; }

    if (position.current.z > 2) { position.current.z = 2; velocity.current.z *= -0.5; }
    if (position.current.z < -4) { position.current.z = -4; velocity.current.z *= -0.5; }


    // 4. Collisions
    otherBalls.current.forEach((otherMesh, otherId) => {
        if (id === otherId || !otherMesh) return;
        
        const dist = position.current.distanceTo(otherMesh.position);
        const minDist = (scale + (otherMesh.scale.x || 1)) * 0.9;

        if (dist < minDist) {
            const pushDir = position.current.clone().sub(otherMesh.position).normalize();
            const overlap = minDist - dist;
            
            position.current.add(pushDir.clone().multiplyScalar(overlap * 0.2)); 
            velocity.current.add(pushDir.clone().multiplyScalar(10 * delta)); 
        }
    });

    // 5. Jelly Deformation (Stable Lerp)
    const speed = velocity.current.length();
    const targetStretch = Math.min(speed * 0.15, 0.6); // Max stretch
    
    currentStretch.current = THREE.MathUtils.lerp(currentStretch.current, targetStretch, 0.1);
    
    const stretchFactor = 1 + currentStretch.current;
    const squashFactor = 1 / Math.sqrt(stretchFactor);
    
    mesh.current.scale.set(scale * squashFactor, scale * squashFactor, scale * stretchFactor);
    
    // Smooth Rotation to face movement
    if (speed > 0.1) {
        const dummy = new THREE.Object3D();
        dummy.position.copy(position.current);
        dummy.lookAt(position.current.clone().add(velocity.current));
        mesh.current.quaternion.slerp(dummy.quaternion, 0.1);
    }

    // Apply position
    mesh.current.position.copy(position.current);
  });

  return (
    <Sphere 
        ref={mesh} 
        args={[1, 32, 32]} 
        onPointerOver={() => { setHover(true); document.body.style.cursor = 'grab'; }}
        onPointerOut={() => { setHover(false); document.body.style.cursor = 'default'; }}
        onPointerDown={(e) => { 
            e.stopPropagation(); 
            setActive(true); 
            document.body.style.cursor = 'grabbing';
            // @ts-ignore
            e.target.setPointerCapture(e.pointerId);
        }}
        onPointerUp={(e) => { 
            setActive(false); 
            document.body.style.cursor = 'grab';
            // @ts-ignore
            e.target.releasePointerCapture(e.pointerId);
        }}
    >
      <MeshDistortMaterial
        color={color}
        envMapIntensity={1}
        clearcoat={1}
        clearcoatRoughness={0}
        metalness={0.8}
        distort={active ? 0.4 : hovered ? 0.3 : 0.2}
        speed={active ? 4 : 2}
      />
    </Sphere>
  );
};

const CreativeRing = () => {
  const ref = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (ref.current) {
       const t = state.clock.getElapsedTime();
       ref.current.rotation.x = Math.sin(t * 0.2) * 0.2;
       ref.current.rotation.y = t * 0.1;
       ref.current.rotation.z = t * 0.05;
    }
  });

  return (
    <Torus ref={ref} args={[3.5, 0.05, 16, 100]} rotation={[Math.PI / 2, 0, 0]} raycast={() => null}>
      <meshStandardMaterial color="#C5A059" emissive="#C5A059" emissiveIntensity={0.2} transparent opacity={0.4} wireframe />
    </Torus>
  );
}

const PhysicsScene = () => {
    const ballsRef = useRef<THREE.Mesh[]>([]);
    
    const balls = [
        { id: 0, position: [0, 0, 0] as [number, number, number], color: "#1a1a1a", scale: 1.2 },
        { id: 1, position: [-3, 1, -2] as [number, number, number], color: "#C5A059", scale: 0.5 },
        { id: 2, position: [3, -1, -3] as [number, number, number], color: "#444", scale: 0.6 }
    ];

    return (
        <>
            {balls.map(ball => (
                <PhysicsBall 
                    key={ball.id}
                    {...ball}
                    otherBalls={ballsRef}
                />
            ))}
            <CreativeRing />
        </>
    )
}

export const HeroScene: React.FC = () => {
  return (
    <div className="absolute inset-0 z-0 opacity-60 pointer-events-auto">
      <Canvas camera={{ position: [0, 0, 6], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        
        <PhysicsScene />

        <Environment preset="city" />
        <Stars radius={100} depth={50} count={1000} factor={4} saturation={0} fade speed={1} />
      </Canvas>
    </div>
  );
};

export const DigitalCoreScene: React.FC = () => {
  return (
    <div className="w-full h-full absolute inset-0">
      <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
        <ambientLight intensity={1} />
        <spotLight position={[5, 5, 5]} angle={0.3} penumbra={1} intensity={2} color="#C5A059" />
        <pointLight position={[-5, -5, -5]} intensity={0.5} />
        <Environment preset="studio" />
        
        <Float rotationIntensity={0.4} floatIntensity={0.2} speed={1}>
          <group rotation={[0, Math.PI / 4, 0]} position={[-3, 0, 0]}>
            {/* Abstract Server/Tech Structure */}
            
            {/* Central Core */}
            <Box args={[1.5, 2, 1.5]} position={[0, 0, 0]}>
              <meshStandardMaterial color="#111" metalness={0.9} roughness={0.2} />
            </Box>

            {/* Gold Accents/Processors */}
            <Box args={[1.6, 0.2, 1.6]} position={[0, 0.5, 0]}>
               <meshStandardMaterial color="#C5A059" metalness={1} roughness={0.1} />
            </Box>
             <Box args={[1.6, 0.2, 1.6]} position={[0, -0.5, 0]}>
               <meshStandardMaterial color="#C5A059" metalness={1} roughness={0.1} />
            </Box>

            {/* Floating Data Blocks - increased range */}
            <Float speed={4} rotationIntensity={1} floatIntensity={2}>
                <Icosahedron args={[0.3]} position={[2.5, 2, 1]}>
                     <meshStandardMaterial color="#C5A059" wireframe />
                </Icosahedron>
            </Float>
            <Float speed={3} rotationIntensity={1} floatIntensity={2}>
                 <Box args={[0.2, 0.2, 0.2]} position={[-2.5, -2, 1]}>
                     <meshStandardMaterial color="#333" />
                </Box>
            </Float>

            {/* Orbiting Ring */}
            <Torus args={[3, 0.02, 16, 100]} rotation={[Math.PI/2, 0, 0]}>
               <meshStandardMaterial color="#C5A059" metalness={1} roughness={0.1} />
            </Torus>
            
          </group>
        </Float>
      </Canvas>
    </div>
  );
}