import { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface ParticlePortraitProps {
  imageUrl: string;
  isScanning: boolean;
  scanResult: 'idle' | 'scanning' | 'safe' | 'caution' | 'danger';
}

interface ParticleData {
  positions: Float32Array;
  colors: Float32Array;
  originalPositions: Float32Array;
  count: number;
}

function useParticleData(imageUrl: string, maxParticles: number = 3000): ParticleData | null {
  const [data, setData] = useState<ParticleData | null>(null);
  
  useEffect(() => {
    if (!imageUrl) return;
    
    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const size = 64;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      ctx.drawImage(img, 0, 0, size, size);
      const imageData = ctx.getImageData(0, 0, size, size);
      const pixels = imageData.data;
      
      const positions: number[] = [];
      const colors: number[] = [];
      const step = Math.max(1, Math.floor(size * size / maxParticles));
      
      for (let i = 0; i < size * size; i += step) {
        const x = i % size;
        const y = Math.floor(i / size);
        const idx = i * 4;
        
        const r = pixels[idx] / 255;
        const g = pixels[idx + 1] / 255;
        const b = pixels[idx + 2] / 255;
        const a = pixels[idx + 3] / 255;
        
        if (a < 0.1) continue;
        
        const brightness = (r + g + b) / 3;
        if (brightness < 0.05) continue;
        
        const px = (x / size - 0.5) * 2;
        const py = -(y / size - 0.5) * 2;
        const pz = (Math.random() - 0.5) * 0.3;
        
        positions.push(px, py, pz);
        colors.push(r, g, b);
      }
      
      setData({
        positions: new Float32Array(positions),
        colors: new Float32Array(colors),
        originalPositions: new Float32Array(positions),
        count: positions.length / 3,
      });
    };
    
    img.onerror = () => {
      const positions: number[] = [];
      const colors: number[] = [];
      const gridSize = 30;
      
      for (let x = 0; x < gridSize; x++) {
        for (let y = 0; y < gridSize; y++) {
          const px = (x / gridSize - 0.5) * 2;
          const py = (y / gridSize - 0.5) * 2;
          const pz = (Math.random() - 0.5) * 0.3;
          
          positions.push(px, py, pz);
          colors.push(0.15, 0.9, 0.8);
        }
      }
      
      setData({
        positions: new Float32Array(positions),
        colors: new Float32Array(colors),
        originalPositions: new Float32Array(positions),
        count: positions.length / 3,
      });
    };
    
    img.src = imageUrl;
  }, [imageUrl, maxParticles]);
  
  return data;
}

const vertexShader = `
  attribute vec3 color;
  attribute vec3 originalPosition;
  varying vec3 vColor;
  varying float vDistance;
  uniform float uTime;
  uniform float uIntensity;
  uniform float uScanProgress;
  uniform vec3 uGlowColor;
  
  void main() {
    vColor = color;
    
    vec3 pos = position;
    
    float noise = sin(pos.x * 10.0 + uTime * 2.0) * cos(pos.y * 10.0 + uTime * 1.5);
    float displacement = noise * 0.1 * uIntensity;
    
    float scanWave = sin((pos.y + 1.0) * 3.14159 - uScanProgress * 6.28) * 0.5 + 0.5;
    scanWave = pow(scanWave, 3.0);
    
    pos.z += displacement + scanWave * 0.3 * uIntensity;
    pos.x += sin(uTime * 3.0 + pos.y * 5.0) * 0.02 * uIntensity;
    pos.y += cos(uTime * 2.0 + pos.x * 5.0) * 0.02 * uIntensity;
    
    float swirl = uTime * 0.5;
    float dist = length(pos.xy);
    float angle = atan(pos.y, pos.x) + swirl * uIntensity * 0.3 * (1.0 - dist);
    pos.x = cos(angle) * dist * (1.0 + sin(uTime) * 0.05 * uIntensity);
    pos.y = sin(angle) * dist * (1.0 + sin(uTime) * 0.05 * uIntensity);
    
    vDistance = length(pos);
    
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = (3.0 + uIntensity * 2.0) * (300.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = `
  varying vec3 vColor;
  varying float vDistance;
  uniform float uTime;
  uniform float uIntensity;
  uniform vec3 uGlowColor;
  
  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    
    float alpha = 1.0 - smoothstep(0.3, 0.5, dist);
    
    vec3 color = mix(vColor, uGlowColor, uIntensity * 0.5);
    
    float glow = sin(uTime * 3.0 + vDistance * 5.0) * 0.2 + 0.8;
    color *= glow;
    
    color += uGlowColor * (1.0 - dist) * 0.3 * uIntensity;
    
    gl_FragColor = vec4(color, alpha * 0.9);
  }
`;

function ParticleSystem({ data, isScanning, scanResult }: { 
  data: ParticleData; 
  isScanning: boolean;
  scanResult: string;
}) {
  const pointsRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  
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
    uScanProgress: { value: 0 },
    uGlowColor: { value: glowColor },
  }), []);
  
  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      materialRef.current.uniforms.uGlowColor.value = glowColor;
      
      const targetIntensity = isScanning ? 1.0 : 0.3;
      materialRef.current.uniforms.uIntensity.value += 
        (targetIntensity - materialRef.current.uniforms.uIntensity.value) * 0.05;
      
      if (isScanning) {
        materialRef.current.uniforms.uScanProgress.value = 
          (state.clock.elapsedTime * 0.5) % 1;
      }
    }
    
    if (pointsRef.current) {
      pointsRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.1;
      pointsRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.15) * 0.05;
    }
  });
  
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(data.colors, 3));
    geo.setAttribute('originalPosition', new THREE.BufferAttribute(data.originalPositions, 3));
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

function Scene({ imageUrl, isScanning, scanResult }: ParticlePortraitProps) {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
  const maxParticles = isMobile ? 1500 : 3000;
  const data = useParticleData(imageUrl, maxParticles);
  
  if (!data) {
    return null;
  }
  
  return (
    <ParticleSystem 
      data={data} 
      isScanning={isScanning}
      scanResult={scanResult}
    />
  );
}

function FallbackDisplay({ imageUrl, isScanning, scanResult }: ParticlePortraitProps) {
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
        src={imageUrl}
        alt="Target"
        className="w-full h-full object-cover opacity-70"
        style={{
          filter: `drop-shadow(0 0 15px ${getGlowColor()}) hue-rotate(120deg) saturate(1.5)`,
          animation: isScanning ? 'pulse 1s ease-in-out infinite' : 'none',
        }}
      />
      {isScanning && (
        <div 
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `linear-gradient(transparent 0%, ${getGlowColor()}40 50%, transparent 100%)`,
            animation: 'scan-sweep 1.5s ease-in-out infinite',
          }}
        />
      )}
    </div>
  );
}

export function ParticlePortrait({ imageUrl, isScanning, scanResult }: ParticlePortraitProps) {
  const [webGLSupported, setWebGLSupported] = useState(true);
  const [hasError, setHasError] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  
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
  
  const getGlowColor = () => {
    switch (scanResult) {
      case 'danger': return '#ff3232';
      case 'caution': return '#ffc832';
      case 'safe': return '#32ffc8';
      default: return '#25e2cd';
    }
  };
  
  if (!webGLSupported || hasError || !imageUrl) {
    return <FallbackDisplay imageUrl={imageUrl || ''} isScanning={isScanning} scanResult={scanResult} />;
  }
  
  return (
    <div ref={containerRef} className="w-full h-full relative overflow-hidden bg-[#020502]">
      <Canvas
        camera={{ position: [0, 0, 2.5], fov: 50 }}
        gl={{ 
          antialias: true, 
          alpha: true,
          powerPreference: 'high-performance',
        }}
        style={{ background: 'transparent' }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x020502, 1);
        }}
        onError={() => setHasError(true)}
      >
        <ambientLight intensity={0.5} />
        <Scene 
          imageUrl={imageUrl}
          isScanning={isScanning}
          scanResult={scanResult}
        />
      </Canvas>
      
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at center, transparent 40%, rgba(2,5,2,0.9) 100%)`,
          boxShadow: `inset 0 0 30px ${getGlowColor()}30`,
        }}
      />
      
      <div 
        className="absolute inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage: `repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            rgba(0, 0, 0, 0.5) 2px,
            rgba(0, 0, 0, 0.5) 4px
          )`,
        }}
      />
      
      {isScanning && (
        <div className="absolute top-2 left-2 flex items-center gap-1">
          <div 
            className="w-2 h-2 rounded-full animate-pulse"
            style={{ backgroundColor: getGlowColor() }}
          />
          <span className="text-[8px] font-mono" style={{ color: getGlowColor() }}>
            ANALYZING
          </span>
        </div>
      )}
    </div>
  );
}
