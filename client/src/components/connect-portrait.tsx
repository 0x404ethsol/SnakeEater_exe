import { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface CyberFaceProps {
  isScanning: boolean;
  isConnected: boolean;
  scanResult: 'idle' | 'scanning' | 'safe' | 'caution' | 'danger';
}

interface ParticleData {
  positions: Float32Array;
  colors: Float32Array;
  sizes: Float32Array;
  originalPositions: Float32Array;
  velocities: Float32Array;
  count: number;
}

function useCyberFaceData(maxParticles: number = 4000): ParticleData {
  return useMemo(() => {
    const positions: number[] = [];
    const colors: number[] = [];
    const sizes: number[] = [];
    const velocities: number[] = [];
    
    const faceWidth = 1.0;
    const faceHeight = 1.4;
    
    // Helper to check if point is inside face outline (oval)
    const isInFace = (x: number, y: number): boolean => {
      const normalizedX = x / faceWidth;
      const normalizedY = (y + 0.1) / faceHeight;
      return (normalizedX * normalizedX + normalizedY * normalizedY) < 1;
    };
    
    // Check if near eye region
    const isEyeRegion = (x: number, y: number): boolean => {
      const leftEyeX = -0.35, rightEyeX = 0.35, eyeY = 0.25;
      const eyeRadius = 0.12;
      const leftDist = Math.sqrt((x - leftEyeX) ** 2 + (y - eyeY) ** 2);
      const rightDist = Math.sqrt((x - rightEyeX) ** 2 + (y - eyeY) ** 2);
      return leftDist < eyeRadius || rightDist < eyeRadius;
    };
    
    // Check if near nose region
    const isNoseRegion = (x: number, y: number): boolean => {
      return Math.abs(x) < 0.08 && y > -0.2 && y < 0.2;
    };
    
    // Check if near mouth region
    const isMouthRegion = (x: number, y: number): boolean => {
      return Math.abs(x) < 0.25 && y > -0.55 && y < -0.35;
    };
    
    // Check if on face outline edge
    const isOnFaceEdge = (x: number, y: number): boolean => {
      const normalizedX = x / faceWidth;
      const normalizedY = (y + 0.1) / faceHeight;
      const dist = normalizedX * normalizedX + normalizedY * normalizedY;
      return dist > 0.85 && dist < 1.0;
    };
    
    // Generate face particles on a grid
    const gridSize = 60;
    for (let i = 0; i < gridSize; i++) {
      for (let j = 0; j < gridSize; j++) {
        const x = (i / gridSize - 0.5) * 2.5;
        const y = (j / gridSize - 0.5) * 3.2;
        
        if (!isInFace(x, y)) continue;
        
        const isEye = isEyeRegion(x, y);
        const isNose = isNoseRegion(x, y);
        const isMouth = isMouthRegion(x, y);
        const isEdge = isOnFaceEdge(x, y);
        
        // Determine z-depth based on facial features (3D effect)
        let z = 0;
        if (isEye) {
          z = -0.1; // Eyes recessed
        } else if (isNose) {
          z = 0.15 + (0.2 - Math.abs(y)) * 0.3; // Nose protrudes
        } else if (isEdge) {
          z = -0.2; // Edge curves back
        } else {
          // General face curvature
          const normalizedX = x / faceWidth;
          const normalizedY = (y + 0.1) / faceHeight;
          const dist = Math.sqrt(normalizedX * normalizedX + normalizedY * normalizedY);
          z = (1 - dist) * 0.3;
        }
        
        // Add some randomness
        z += (Math.random() - 0.5) * 0.1;
        
        positions.push(x, y, z);
        
        // Color based on feature
        let r, g, b;
        if (isEye) {
          // Bright glowing eyes
          r = 0.4 + Math.random() * 0.2;
          g = 0.95 + Math.random() * 0.05;
          b = 1.0;
        } else if (isEdge) {
          // Bright edge outline
          r = 0.1;
          g = 0.9 + Math.random() * 0.1;
          b = 0.95;
        } else if (isNose || isMouth) {
          // Feature highlights
          r = 0.15;
          g = 0.75 + Math.random() * 0.15;
          b = 0.85;
        } else {
          // General face - subtle teal
          r = 0.05 + Math.random() * 0.1;
          g = 0.5 + Math.random() * 0.3;
          b = 0.7 + Math.random() * 0.2;
        }
        colors.push(r, g, b);
        
        // Size based on feature
        let size = 0.8 + Math.random() * 0.4;
        if (isEye) size = 1.5 + Math.random() * 0.5;
        if (isEdge) size = 1.2 + Math.random() * 0.3;
        sizes.push(size);
        
        velocities.push(
          (Math.random() - 0.5) * 0.01,
          (Math.random() - 0.5) * 0.01,
          (Math.random() - 0.5) * 0.01
        );
      }
    }
    
    // Add radiating lines from face (like in the reference image)
    const numRays = 40;
    const particlesPerRay = 15;
    for (let ray = 0; ray < numRays; ray++) {
      const angle = (ray / numRays) * Math.PI * 2;
      const startRadius = 1.2;
      const endRadius = 1.8;
      
      for (let p = 0; p < particlesPerRay; p++) {
        const t = p / particlesPerRay;
        const radius = startRadius + (endRadius - startRadius) * t;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius - 0.1;
        const z = (Math.random() - 0.5) * 0.3;
        
        positions.push(x, y, z);
        
        // Fading ray color
        const fade = 1 - t * 0.7;
        colors.push(0.1 * fade, 0.7 * fade, 0.8 * fade);
        
        sizes.push(0.5 + Math.random() * 0.3);
        
        velocities.push(
          Math.cos(angle) * 0.02,
          Math.sin(angle) * 0.02,
          (Math.random() - 0.5) * 0.01
        );
      }
    }
    
    // Add floating ambient particles
    const ambientCount = 300;
    for (let i = 0; i < ambientCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const radius = 0.5 + Math.random() * 1.5;
      const x = Math.cos(theta) * radius;
      const y = (Math.random() - 0.5) * 3;
      const z = (Math.random() - 0.5) * 1.5;
      
      positions.push(x, y, z);
      
      colors.push(0.1, 0.5 + Math.random() * 0.3, 0.6 + Math.random() * 0.3);
      
      sizes.push(0.3 + Math.random() * 0.4);
      
      velocities.push(
        (Math.random() - 0.5) * 0.03,
        (Math.random() - 0.5) * 0.03,
        (Math.random() - 0.5) * 0.03
      );
    }
    
    return {
      positions: new Float32Array(positions),
      colors: new Float32Array(colors),
      sizes: new Float32Array(sizes),
      originalPositions: new Float32Array(positions),
      velocities: new Float32Array(velocities),
      count: positions.length / 3,
    };
  }, [maxParticles]);
}

const vertexShader = `
  attribute float size;
  attribute vec3 color;
  attribute vec3 originalPosition;
  attribute vec3 velocity;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vSize;
  uniform float uTime;
  uniform float uIntensity;
  uniform float uExplosion;
  uniform float uFormation;
  uniform vec3 uGlowColor;
  uniform vec2 uMouse;
  uniform float uMouseIntensity;
  
  float noise(vec3 p) {
    return fract(sin(dot(p, vec3(12.9898, 78.233, 45.164))) * 43758.5453);
  }
  
  void main() {
    vColor = mix(color, uGlowColor, uIntensity * 0.25);
    vSize = size;
    
    vec3 pos = position;
    vec3 origPos = originalPosition;
    
    float particleNoise = noise(origPos * 10.0 + uTime);
    
    // Subtle breathing/pulsing effect for the face
    float breathe = sin(uTime * 1.2) * 0.03;
    pos.z += breathe * (1.0 - length(origPos.xy) * 0.3);
    
    // Gentle wave ripple across face
    float waveX = sin(uTime * 2.0 + origPos.y * 3.0) * 0.015;
    float waveY = cos(uTime * 1.5 + origPos.x * 3.0) * 0.015;
    pos.x += waveX * uIntensity;
    pos.y += waveY * uIntensity;
    
    // Floating particle drift for ambient particles (further from center)
    float distFromCenter = length(origPos.xy);
    if (distFromCenter > 1.2) {
      pos.x += sin(uTime * 0.8 + particleNoise * 5.0) * 0.05;
      pos.y += cos(uTime * 0.6 + particleNoise * 5.0) * 0.05;
      pos.z += sin(uTime * 1.0 + particleNoise * 3.0) * 0.08;
    }
    
    // Mouse interaction - particles repel from mouse
    vec2 mouseDir = pos.xy - uMouse;
    float mouseDist = length(mouseDir);
    float mouseEffect = smoothstep(0.7, 0.0, mouseDist) * uMouseIntensity;
    
    // Push particles away from mouse with ripple effect
    if (mouseDist > 0.01) {
      vec2 normalizedMouseDir = normalize(mouseDir);
      pos.xy += normalizedMouseDir * mouseEffect * 0.35;
      pos.z += mouseEffect * 0.3 * sin(uTime * 6.0 + mouseDist * 12.0);
    }
    
    // Add color boost near mouse - make it glow brighter
    vColor = mix(vColor, uGlowColor * 1.8, mouseEffect * 0.6);
    
    // Subtle data stream effect - particles shimmer
    float shimmer = sin(uTime * 8.0 + origPos.y * 15.0 + origPos.x * 10.0) * 0.5 + 0.5;
    vColor += uGlowColor * shimmer * 0.1 * uIntensity;
    
    // Pulsing glow based on position
    float pulse = 1.0 + sin(uTime * 2.5 + length(origPos) * 3.0) * 0.08;
    
    vAlpha = 0.8 + sin(uTime * 3.0 + particleNoise * 8.0) * 0.2;
    vAlpha = mix(vAlpha, 1.0, mouseEffect * 0.5);
    
    // Eye particles should always be bright
    if (origPos.y > 0.15 && origPos.y < 0.35 && abs(origPos.x) > 0.25 && abs(origPos.x) < 0.45) {
      vAlpha = 1.0;
      vColor += uGlowColor * 0.3;
    }
    
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float dynamicSize = size * pulse * (1.0 + sin(uTime * 5.0 + particleNoise * 15.0) * 0.1);
    dynamicSize *= (1.0 + mouseEffect * 0.5);
    gl_PointSize = dynamicSize * (300.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vSize;
  uniform float uTime;
  uniform float uIntensity;
  uniform vec3 uGlowColor;
  
  void main() {
    vec2 center = gl_PointCoord - vec2(0.5);
    float dist = length(center);
    if (dist > 0.5) discard;
    
    // Create 3D sphere effect with shading
    float sphereDist = dist * 2.0;
    float z = sqrt(1.0 - sphereDist * sphereDist);
    
    // Lighting from top-left
    vec3 lightDir = normalize(vec3(-0.4, 0.6, 1.0));
    vec3 normal = normalize(vec3(center * 2.0, z));
    float diffuse = max(dot(normal, lightDir), 0.0);
    
    // Specular highlight
    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    vec3 reflectDir = reflect(-lightDir, normal);
    float specular = pow(max(dot(viewDir, reflectDir), 0.0), 32.0);
    
    // Combine lighting
    vec3 color = vColor * (0.4 + diffuse * 0.6);
    color += vec3(1.0, 1.0, 1.0) * specular * 0.6;
    
    // Add glow effect
    float glow = 1.0 - dist * 2.0;
    glow = pow(max(glow, 0.0), 2.0);
    color += uGlowColor * glow * 0.3 * uIntensity;
    
    // Rim light effect
    float rimLight = 1.0 - z;
    rimLight = pow(rimLight, 2.0);
    color += uGlowColor * rimLight * 0.4;
    
    // Soft alpha falloff for smooth edges
    float alpha = 1.0 - smoothstep(0.4, 0.5, dist);
    
    gl_FragColor = vec4(color, alpha * vAlpha);
  }
`;

function ParticleSystem({ data, isScanning, isConnected, scanResult, mousePosition }: { 
  data: ParticleData; 
  isScanning: boolean;
  isConnected: boolean;
  scanResult: string;
  mousePosition: THREE.Vector2;
}) {
  const pointsRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const formationRef = useRef(0);
  const explosionRef = useRef(0);
  const mouseIntensityRef = useRef(0);
  
  const glowColor = useMemo(() => {
    switch (scanResult) {
      case 'danger': return new THREE.Vector3(1.0, 0.2, 0.2);
      case 'caution': return new THREE.Vector3(1.0, 0.8, 0.2);
      case 'safe': return new THREE.Vector3(0.2, 1.0, 0.8);
      default: return new THREE.Vector3(0.15, 0.9, 0.8);
    }
  }, [scanResult]);
  
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uIntensity: { value: 0 },
    uExplosion: { value: 0 },
    uFormation: { value: 0 },
    uGlowColor: { value: glowColor },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uMouseIntensity: { value: 0 },
  }), []);
  
  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      materialRef.current.uniforms.uGlowColor.value = glowColor;
      
      // Update mouse position
      materialRef.current.uniforms.uMouse.value.copy(mousePosition);
      
      // Smooth mouse intensity based on mouse movement
      const isMouseActive = mousePosition.x !== 0 || mousePosition.y !== 0;
      const targetMouseIntensity = isMouseActive ? 1.0 : 0.0;
      mouseIntensityRef.current += (targetMouseIntensity - mouseIntensityRef.current) * 0.1;
      materialRef.current.uniforms.uMouseIntensity.value = mouseIntensityRef.current;
      
      const targetIntensity = isScanning ? 1.5 : isConnected ? 0.8 : 0.3;
      materialRef.current.uniforms.uIntensity.value += 
        (targetIntensity - materialRef.current.uniforms.uIntensity.value) * 0.05;
      
      const targetFormation = isConnected ? 1.0 : 0.0;
      formationRef.current += (targetFormation - formationRef.current) * 0.02;
      materialRef.current.uniforms.uFormation.value = formationRef.current;
      
      if (isScanning) {
        const scanPulse = Math.sin(state.clock.elapsedTime * 2.0) * 0.1;
        explosionRef.current = scanPulse > 0 ? scanPulse : 0;
      } else {
        explosionRef.current *= 0.95;
      }
      materialRef.current.uniforms.uExplosion.value = explosionRef.current;
    }
    
    if (pointsRef.current) {
      const baseRotation = Math.sin(state.clock.elapsedTime * 0.15) * 0.15;
      const scanRotation = isScanning ? Math.sin(state.clock.elapsedTime * 0.5) * 0.1 : 0;
      pointsRef.current.rotation.y = baseRotation + scanRotation;
      pointsRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.1) * 0.05;
      pointsRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.08) * 0.02;
    }
  });
  
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(data.colors, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(data.sizes, 1));
    geo.setAttribute('originalPosition', new THREE.BufferAttribute(data.originalPositions, 3));
    geo.setAttribute('velocity', new THREE.BufferAttribute(data.velocities, 3));
    return geo;
  }, [data]);
  
  return (
    <points ref={pointsRef} geometry={geometry}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function FloatingParticles({ isConnected, scanResult }: { isConnected: boolean; scanResult: string }) {
  const particlesRef = useRef<THREE.Points>(null);
  
  const glowColor = useMemo(() => {
    switch (scanResult) {
      case 'danger': return new THREE.Color(1.0, 0.2, 0.2);
      case 'caution': return new THREE.Color(1.0, 0.8, 0.2);
      case 'safe': return new THREE.Color(0.2, 1.0, 0.8);
      default: return new THREE.Color(0.15, 0.9, 0.8);
    }
  }, [scanResult]);
  
  const { positions, colors } = useMemo(() => {
    const pos: number[] = [];
    const col: number[] = [];
    const count = 100;
    
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const r = 1.5 + Math.random() * 1.0;
      
      pos.push(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi)
      );
      
      col.push(0.15, 0.9, 0.8);
    }
    
    return {
      positions: new Float32Array(pos),
      colors: new Float32Array(col),
    };
  }, []);
  
  useFrame((state) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y = state.clock.elapsedTime * 0.1;
      particlesRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.05) * 0.1;
      
      const geo = particlesRef.current.geometry;
      const posAttr = geo.getAttribute('position');
      const time = state.clock.elapsedTime;
      
      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        const y = posAttr.getY(i);
        const z = posAttr.getZ(i);
        
        const offset = Math.sin(time * 2 + i * 0.5) * 0.01;
        posAttr.setY(i, y + offset);
      }
      posAttr.needsUpdate = true;
    }
  });
  
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [positions, colors]);
  
  return (
    <points ref={particlesRef} geometry={geometry}>
      <pointsMaterial
        size={0.03}
        vertexColors
        transparent
        opacity={0.6}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

function Scene({ isScanning, isConnected, scanResult, mousePosition }: CyberFaceProps & { mousePosition: THREE.Vector2 }) {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
  const isSmallMobile = typeof window !== 'undefined' && window.innerWidth < 400;
  const maxParticles = isSmallMobile ? 1200 : isMobile ? 1800 : 4000;
  const data = useCyberFaceData(maxParticles);
  
  return (
    <>
      <ParticleSystem 
        data={data} 
        isScanning={isScanning}
        isConnected={isConnected}
        scanResult={scanResult}
        mousePosition={mousePosition}
      />
      <FloatingParticles isConnected={isConnected} scanResult={scanResult} />
    </>
  );
}

function FallbackDisplay({ isScanning, isConnected, scanResult }: CyberFaceProps) {
  const getGlowColor = () => {
    switch (scanResult) {
      case 'danger': return '#ff3232';
      case 'caution': return '#ffc832';
      case 'safe': return '#32ffc8';
      default: return '#25e2cd';
    }
  };
  
  return (
    <div className="w-full h-full flex items-center justify-center bg-[#020502] relative overflow-hidden">
      <img 
        src="/attached_assets/image_1765149447857.png"
        alt="AI Interface"
        className="w-full h-full object-cover opacity-70"
        style={{
          filter: `drop-shadow(0 0 20px ${getGlowColor()}) hue-rotate(120deg) saturate(1.5)`,
          animation: isScanning ? 'pulse 1s ease-in-out infinite' : 'none',
        }}
      />
    </div>
  );
}

export function ConnectPortrait({ isScanning, isConnected, scanResult }: CyberFaceProps) {
  const [webGLSupported, setWebGLSupported] = useState(true);
  const [hasError, setHasError] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePosition] = useState(() => new THREE.Vector2(0, 0));
  
  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        setWebGLSupported(false);
      }
    } catch {
      setWebGLSupported(false);
    }
  }, []);
  
  const handleMouseMove = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    
    mousePosition.set(x * 1.5, y * 1.5);
  }, [mousePosition]);
  
  const handleMouseLeave = useCallback(() => {
    mousePosition.set(0, 0);
  }, [mousePosition]);
  
  const getGlowColor = () => {
    switch (scanResult) {
      case 'danger': return '#ff3232';
      case 'caution': return '#ffc832';
      case 'safe': return '#32ffc8';
      default: return '#25e2cd';
    }
  };
  
  if (!webGLSupported || hasError) {
    return <FallbackDisplay isScanning={isScanning} isConnected={isConnected} scanResult={scanResult} />;
  }
  
  return (
    <div 
      ref={containerRef}
      className="w-full h-full relative overflow-hidden bg-[#010301] cursor-pointer" 
      style={{ contain: 'strict' }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <Canvas
        camera={{ position: [0, 0, 3], fov: 50 }}
        gl={{ 
          antialias: true, 
          alpha: true,
          powerPreference: 'high-performance',
        }}
        style={{ 
          background: 'transparent',
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
        }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x010301, 1);
        }}
        onError={() => setHasError(true)}
      >
        <ambientLight intensity={0.3} />
        <pointLight position={[0, 0, 4]} intensity={1.5} color="#25e2cd" />
        <pointLight position={[-2, 2, 2]} intensity={0.5} color="#00ff88" />
        <pointLight position={[2, -2, 2]} intensity={0.5} color="#00ffcc" />
        <Scene 
          isScanning={isScanning}
          isConnected={isConnected}
          scanResult={scanResult}
          mousePosition={mousePosition}
        />
      </Canvas>
      
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at center, transparent 30%, rgba(1,3,1,0.95) 100%)`,
          boxShadow: `inset 0 0 60px ${getGlowColor()}20`,
        }}
      />
      
      <div 
        className="absolute inset-0 pointer-events-none opacity-15"
        style={{
          backgroundImage: `repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            rgba(0, 0, 0, 0.4) 2px,
            rgba(0, 0, 0, 0.4) 4px
          )`,
        }}
      />
      
      <div 
        className="absolute inset-0 pointer-events-none animate-pulse opacity-20"
        style={{
          background: `linear-gradient(135deg, transparent 0%, ${getGlowColor()}10 50%, transparent 100%)`,
        }}
      />
      
      {isScanning && (
        <div className="absolute top-2 left-2 flex items-center gap-1 z-10">
          <div 
            className="w-2 h-2 rounded-full animate-ping"
            style={{ backgroundColor: getGlowColor() }}
          />
          <span className="text-[8px] font-mono tracking-wider animate-pulse" style={{ color: getGlowColor() }}>
            ANALYZING
          </span>
        </div>
      )}
      
      {!isScanning && isConnected && (
        <div className="absolute top-2 left-2 flex items-center gap-1 z-10">
          <div 
            className="w-2 h-2 rounded-full"
            style={{ 
              backgroundColor: getGlowColor(),
              boxShadow: `0 0 10px ${getGlowColor()}`,
            }}
          />
          <span className="text-[8px] font-mono tracking-wider" style={{ color: getGlowColor() }}>
            LINKED
          </span>
        </div>
      )}
      
      <div 
        className="absolute bottom-2 right-2 text-[6px] font-mono opacity-50 z-10"
        style={{ color: getGlowColor() }}
      >
        3D.PARTICLE.SYS
      </div>
    </div>
  );
}
