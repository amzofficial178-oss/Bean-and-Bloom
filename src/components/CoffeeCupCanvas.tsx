import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { computeCupScrollPose } from '../utils/cafeLogic';

interface CoffeeCupCanvasProps {
  scrollRangePx?: number;
  roastTone?: 'latte' | 'espresso';
  onRotationChange?: (degrees: number, progress: number) => void;
}

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createCeramicTextures(maxAnisotropy: number) {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  cCtx.fillStyle = '#e8d7c2';
  cCtx.fillRect(0, 0, size, size);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Subtle horizontal wheel-thrown ceramic rings + stoneware speckles
  for (let y = 0; y < size; y += 3) {
    const bandAlpha = 0.025 + ((Math.sin(y * 0.45) + 1) * 0.5) * 0.025;
    cCtx.fillStyle = `rgba(120, 88, 62, ${bandAlpha})`;
    cCtx.fillRect(0, y, size, 1.5);

    const gray = Math.round(124 + Math.sin(y * 0.45) * 14);
    bCtx.fillStyle = `rgb(${gray},${gray},${gray})`;
    bCtx.fillRect(0, y, size, 2);
  }

  // Deterministic pseudo-random stoneware mineral flecks
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.5 + rand() * 1.3;
    const dark = rand() > 0.35;
    cCtx.fillStyle = dark
      ? `rgba(82, 52, 34, ${0.14 + rand() * 0.22})`
      : `rgba(255, 250, 242, ${0.25 + rand() * 0.25})`;
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();

    bCtx.fillStyle = dark ? 'rgba(95,95,95,0.45)' : 'rgba(155,155,155,0.35)';
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(2, 1);
  colorMap.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 1);
  bumpMap.anisotropy = maxAnisotropy;

  return { colorMap, bumpMap };
}

function createLatteArtTexture(
  mode: 'latte' | 'espresso',
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.48;

  // Base crema radial gradient
  const grad = ctx.createRadialGradient(cx, cy, radius * 0.1, cx, cy, radius);
  if (mode === 'latte') {
    grad.addColorStop(0, '#be7a3e');
    grad.addColorStop(0.55, '#965423');
    grad.addColorStop(0.86, '#6a3412');
    grad.addColorStop(1, '#471f09');
  } else {
    grad.addColorStop(0, '#965020');
    grad.addColorStop(0.5, '#6c3411');
    grad.addColorStop(0.88, '#441e08');
    grad.addColorStop(1, '#2b1004');
  }

  ctx.fillStyle = '#4a210c';
  ctx.fillRect(0, 0, size, size);

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  if (mode === 'latte') {
    // Milk foam rosetta petals
    ctx.save();
    ctx.translate(cx, cy);

    ctx.fillStyle = 'rgba(249, 240, 226, 0.92)';
    const drawLeafPair = (
      yOffset: number,
      spread: number,
      leafW: number,
      leafH: number
    ) => {
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(side * spread * 0.45, yOffset);
        ctx.rotate(side * 0.55);
        ctx.beginPath();
        ctx.ellipse(0, 0, leafW, leafH, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    drawLeafPair(78, 30, 26, 16);
    drawLeafPair(44, 60, 44, 21);
    drawLeafPair(6, 76, 54, 22);
    drawLeafPair(-34, 72, 48, 20);
    drawLeafPair(-72, 54, 36, 17);

    // Top heart crown
    ctx.beginPath();
    ctx.arc(-22, -108, 24, 0, Math.PI * 2);
    ctx.arc(22, -108, 24, 0, Math.PI * 2);
    ctx.moveTo(-44, -102);
    ctx.lineTo(0, -60);
    ctx.lineTo(44, -102);
    ctx.fill();

    // Central pull-through stem
    ctx.strokeStyle = 'rgba(255, 249, 240, 0.95)';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -98);
    ctx.lineTo(0, 118);
    ctx.stroke();

    // Fine caramel crema outline around foam
    ctx.strokeStyle = 'rgba(130, 74, 32, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -90);
    ctx.lineTo(0, 110);
    ctx.stroke();

    ctx.restore();
  } else {
    // Rich espresso tiger striping
    let seed = 9182;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 42; i++) {
      const angle = rand() * Math.PI * 2;
      const dist = rand() * radius * 0.72;
      ctx.fillStyle =
        rand() > 0.5 ? 'rgba(218, 163, 102, 0.25)' : 'rgba(54, 22, 6, 0.25)';
      ctx.beginPath();
      ctx.ellipse(
        cx + Math.cos(angle) * dist,
        cy + Math.sin(angle) * dist,
        8 + rand() * 20,
        3 + rand() * 7,
        angle + 0.5,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }

  // Micro-foam bubbles around rim
  let bSeed = 1337;
  const bRand = () => {
    bSeed = (bSeed * 16807) % 2147483647;
    return (bSeed - 1) / 2147483646;
  };
  for (let i = 0; i < 140; i++) {
    const a = bRand() * Math.PI * 2;
    const r = radius * (0.65 + bRand() * 0.31);
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    ctx.fillStyle = `rgba(255, 240, 215, ${0.14 + bRand() * 0.24})`;
    ctx.beginPath();
    ctx.arc(x, y, 0.9 + bRand() * 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.1,
    size / 2,
    size / 2,
    size * 0.48
  );
  grad.addColorStop(0, 'rgba(38, 22, 13, 0.42)');
  grad.addColorStop(0.55, 'rgba(38, 22, 13, 0.18)');
  grad.addColorStop(1, 'rgba(38, 22, 13, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function CoffeeCupCanvas({
  scrollRangePx = 1050,
  roastTone = 'latte',
  onRotationChange,
}: CoffeeCupCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [rotationDeg, setRotationDeg] = useState(0);

  const onRotationChangeRef = useRef(onRotationChange);
  onRotationChangeRef.current = onRotationChange;

  const roastToneRef = useRef(roastTone);
  roastToneRef.current = roastTone;

  const coffeeMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const textureCacheRef = useRef<{
    latte?: THREE.CanvasTexture;
    espresso?: THREE.CanvasTexture;
  }>({});
  const requestRenderRef = useRef<(() => void) | null>(null);

  // Swap latte/espresso crema texture smoothly without rebuilding WebGLRenderer
  useEffect(() => {
    const mat = coffeeMatRef.current;
    const tex = textureCacheRef.current[roastTone];
    if (mat && tex) {
      mat.map = tex;
      mat.needsUpdate = true;
      requestRenderRef.current?.();
    }
  }, [roastTone]);

  useEffect(() => {
    const mount = mountRef.current;
    const container = containerRef.current;
    if (!mount || !container) return;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(280, mount.clientWidth || 560);
    const height = Math.max(300, mount.clientHeight || 560);
    renderer.setSize(width, height);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Mandatory Studio Environment Reflections for brass spoon & glazed ceramic
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 1.85, 4.95);
    camera.lookAt(0, 0.36, 0);

    // 3-Point Warm Espresso Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xfff5e8, 0x5c3c28, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff0db, 2.1);
    keyLight.position.set(3.4, 5.2, 3.8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 14;
      keyLight.shadow.camera.left = -2.5;
      keyLight.shadow.camera.right = 2.5;
      keyLight.shadow.camera.top = 2.5;
      keyLight.shadow.camera.bottom = -2.5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffcb91, 1.15);
    rimLight.position.set(-3.8, 2.8, -3.2);
    scene.add(rimLight);

    // Procedural Materials & Textures
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const { colorMap: ceramicMap, bumpMap: ceramicBump } =
      createCeramicTextures(maxAniso);
    const latteTex = createLatteArtTexture('latte', maxAniso);
    const espressoTex = createLatteArtTexture('espresso', maxAniso);
    textureCacheRef.current = { latte: latteTex, espresso: espressoTex };

    const contactShadowTex = createContactShadowTexture();

    const ceramicMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: ceramicMap,
      bumpMap: ceramicBump,
      bumpScale: 0.008,
      roughness: 0.38,
      metalness: 0.02,
      clearcoat: 0.48,
      clearcoatRoughness: 0.22,
    });

    const saucerAccentMat = new THREE.MeshStandardMaterial({
      color: 0xb97b45,
      roughness: 0.28,
      metalness: 0.85,
    });

    const brassSpoonMat = new THREE.MeshPhysicalMaterial({
      color: 0xd49d5e,
      roughness: 0.18,
      metalness: 0.94,
      anisotropy: 0.7,
    });

    const coffeeSurfaceMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: roastToneRef.current === 'latte' ? latteTex : espressoTex,
      roughness: 0.14,
      metalness: 0.0,
      clearcoat: 0.62,
      clearcoatRoughness: 0.15,
    });
    coffeeMatRef.current = coffeeSurfaceMat;

    const beanMat = new THREE.MeshStandardMaterial({
      color: 0x3b2012,
      roughness: 0.72,
      metalness: 0.04,
    });

    // Root hero assembly group
    const cupAssembly = new THREE.Group();
    scene.add(cupAssembly);

    const disposables: { dispose: () => void }[] = [
      ceramicMap,
      ceramicBump,
      latteTex,
      espressoTex,
      contactShadowTex,
      ceramicMaterial,
      saucerAccentMat,
      brassSpoonMat,
      coffeeSurfaceMat,
      beanMat,
      envTarget,
    ];

    // 1. Contact Shadow Plane beneath saucer (offset cleanly to avoid Z-fighting)
    const shadowGeo = new THREE.CircleGeometry(1.75, 48);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = -0.02;
    cupAssembly.add(shadowMesh);
    disposables.push(shadowGeo, shadowMat);

    // 2. Sculpted Porcelain Saucer (LatheGeometry)
    const saucerProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.56, 0.0),
      new THREE.Vector2(0.66, 0.025),
      new THREE.Vector2(0.7, 0.045),
      new THREE.Vector2(1.06, 0.12),
      new THREE.Vector2(1.36, 0.21),
      new THREE.Vector2(1.42, 0.225),
      new THREE.Vector2(1.425, 0.195),
      new THREE.Vector2(1.36, 0.175),
      new THREE.Vector2(1.02, 0.085),
      new THREE.Vector2(0.64, 0.01),
      new THREE.Vector2(0.54, 0.0),
      new THREE.Vector2(0.0, 0.0),
    ];
    const saucerGeo = new THREE.LatheGeometry(saucerProfile, 64);
    const saucerMesh = new THREE.Mesh(saucerGeo, ceramicMaterial);
    saucerMesh.castShadow = true;
    saucerMesh.receiveShadow = true;
    cupAssembly.add(saucerMesh);
    disposables.push(saucerGeo);

    // 3. Brass Inlay Ring on Saucer Rim
    const rimRingGeo = new THREE.TorusGeometry(1.385, 0.011, 12, 72);
    const rimRingMesh = new THREE.Mesh(rimRingGeo, saucerAccentMat);
    rimRingMesh.rotation.x = Math.PI / 2;
    rimRingMesh.position.y = 0.218;
    cupAssembly.add(rimRingMesh);
    disposables.push(rimRingGeo);

    // 4. Hollow Tulip Porcelain Cup Body (LatheGeometry)
    const cupProfile = [
      new THREE.Vector2(0.0, 0.04),
      new THREE.Vector2(0.46, 0.04),
      new THREE.Vector2(0.49, 0.07),
      new THREE.Vector2(0.56, 0.16),
      new THREE.Vector2(0.72, 0.42),
      new THREE.Vector2(0.84, 0.72),
      new THREE.Vector2(0.895, 0.96),
      new THREE.Vector2(0.905, 1.03),
      new THREE.Vector2(0.885, 1.055),
      new THREE.Vector2(0.845, 1.055),
      new THREE.Vector2(0.83, 1.01),
      new THREE.Vector2(0.77, 0.74),
      new THREE.Vector2(0.64, 0.42),
      new THREE.Vector2(0.47, 0.18),
      new THREE.Vector2(0.0, 0.14),
    ];
    const cupGeo = new THREE.LatheGeometry(cupProfile, 64);
    const cupMesh = new THREE.Mesh(cupGeo, ceramicMaterial);
    cupMesh.castShadow = true;
    cupMesh.receiveShadow = true;
    cupAssembly.add(cupMesh);
    disposables.push(cupGeo);

    // 5. Ergonomic Ear-Shaped Cup Handle (TubeGeometry)
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.83, 0.88, 0),
      new THREE.Vector3(1.16, 0.92, 0),
      new THREE.Vector3(1.29, 0.73, 0),
      new THREE.Vector3(1.18, 0.49, 0),
      new THREE.Vector3(0.96, 0.35, 0),
      new THREE.Vector3(0.69, 0.34, 0),
    ]);
    const handleGeo = new THREE.TubeGeometry(handleCurve, 44, 0.068, 18, false);
    const handleMesh = new THREE.Mesh(handleGeo, ceramicMaterial);
    handleMesh.scale.set(1, 1, 0.82);
    handleMesh.castShadow = true;
    cupAssembly.add(handleMesh);
    disposables.push(handleGeo);

    // 6. Latte / Espresso Crema Liquid Surface
    const liquidGeo = new THREE.CircleGeometry(0.82, 64);
    const liquidMesh = new THREE.Mesh(liquidGeo, coffeeSurfaceMat);
    liquidMesh.rotation.x = -Math.PI / 2;
    liquidMesh.rotation.z = -0.3;
    liquidMesh.position.y = 0.945;
    liquidMesh.receiveShadow = true;
    cupAssembly.add(liquidMesh);
    disposables.push(liquidGeo);

    // 7. Brushed Brass Espresso Spoon resting on saucer
    const spoonGroup = new THREE.Group();
    const spoonStemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.34, 0.03, 0),
      new THREE.Vector3(0.16, 0.045, 0),
      new THREE.Vector3(0.62, 0.115, 0),
    ]);
    const stemGeo = new THREE.TubeGeometry(
      spoonStemCurve,
      24,
      0.017,
      10,
      false
    );
    const stemMesh = new THREE.Mesh(stemGeo, brassSpoonMat);
    spoonGroup.add(stemMesh);

    const bowlGeo = new THREE.SphereGeometry(
      0.135,
      24,
      16,
      0,
      Math.PI * 2,
      0,
      Math.PI * 0.45
    );
    const bowlMesh = new THREE.Mesh(bowlGeo, brassSpoonMat);
    bowlMesh.scale.set(1.4, 0.45, 0.96);
    bowlMesh.rotation.x = Math.PI;
    bowlMesh.position.set(-0.46, 0.055, 0);
    spoonGroup.add(bowlMesh);

    spoonGroup.position.set(0.18, 0.195, 0.94);
    spoonGroup.rotation.y = 0.48;
    spoonGroup.rotation.z = 0.08;
    cupAssembly.add(spoonGroup);
    disposables.push(stemGeo, bowlGeo);

    // 8. Three Roasted Coffee Beans resting on saucer
    const beanGeo = new THREE.SphereGeometry(0.065, 16, 12);
    beanGeo.scale(1.25, 0.68, 0.88);
    const beanPlacements = [
      { x: -0.95, y: 0.16, z: 0.48, ry: 0.6 },
      { x: -1.06, y: 0.18, z: 0.25, ry: 1.9 },
      { x: -0.84, y: 0.15, z: 0.66, ry: -0.4 },
    ];
    for (const p of beanPlacements) {
      const bean = new THREE.Mesh(beanGeo, beanMat);
      bean.position.set(p.x, p.y, p.z);
      bean.rotation.set(0.15, p.ry, 0.1);
      bean.castShadow = true;
      cupAssembly.add(bean);
    }
    disposables.push(beanGeo);

    // Initial pose from current scroll position
    const initialPose = computeCupScrollPose(window.scrollY, scrollRangePx);
    let currentRotY = initialPose.rotationY;
    let currentRotX = initialPose.rotationX;
    let currentElevY = initialPose.elevationY;
    let targetRotY = initialPose.rotationY;
    let targetRotX = initialPose.rotationX;
    let targetElevY = initialPose.elevationY;
    let currentProgress = initialPose.progress;

    let dragOffsetY = 0;
    let dragOffsetX = 0;
    let isDragging = false;
    let lastPointerX = 0;
    let lastPointerY = 0;

    const applyPose = () => {
      cupAssembly.rotation.y = currentRotY + dragOffsetY;
      cupAssembly.rotation.x = THREE.MathUtils.clamp(
        currentRotX + dragOffsetX,
        0.1,
        0.82
      );
      cupAssembly.position.y = currentElevY;
    };
    applyPose();

    const initialDeg = Math.round(
      THREE.MathUtils.radToDeg(cupAssembly.rotation.y)
    );
    setRotationDeg(initialDeg);
    container.dataset.cupReady = 'true';
    container.dataset.cupRotation = String(initialDeg);
    onRotationChangeRef.current?.(initialDeg, initialPose.progress);

    // Pre-warm shaders on GPU devices
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let lastTickMs = performance.now();
    let lastReportedDeg = initialDeg;

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        renderDirty = false;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTickMs) / 1000));
        lastTickMs = now;

        if (reducedMotion || isSoftwareGl) {
          currentRotY = targetRotY;
          currentRotX = targetRotX;
          currentElevY = targetElevY;
        } else {
          const lambda = 9;
          currentRotY = THREE.MathUtils.damp(currentRotY, targetRotY, lambda, dt);
          currentRotX = THREE.MathUtils.damp(currentRotX, targetRotX, lambda, dt);
          currentElevY = THREE.MathUtils.damp(
            currentElevY,
            targetElevY,
            lambda,
            dt
          );
        }

        applyPose();
        renderer.render(scene, camera);

        const deg = Math.round(
          THREE.MathUtils.radToDeg(cupAssembly.rotation.y)
        );
        if (deg !== lastReportedDeg) {
          lastReportedDeg = deg;
          if (container) {
            container.dataset.cupRotation = String(deg);
          }
          setRotationDeg(deg);
          onRotationChangeRef.current?.(deg, currentProgress);
        }

        const needsMoreDamping =
          Math.abs(targetRotY - currentRotY) > 0.001 ||
          Math.abs(targetRotX - currentRotX) > 0.001 ||
          Math.abs(targetElevY - currentElevY) > 0.0005;

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsMoreDamping) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }
    requestRenderRef.current = requestRender;

    // Initial render
    requestRender();

    const handleScroll = () => {
      const pose = computeCupScrollPose(window.scrollY, scrollRangePx);
      targetRotY = pose.rotationY;
      targetRotX = pose.rotationX;
      targetElevY = pose.elevationY;
      currentProgress = pose.progress;
      requestRender();
    };

    const handleResize = () => {
      if (!mount) return;
      const w = Math.max(280, mount.clientWidth);
      const h = Math.max(300, mount.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      renderer.domElement.setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      dragOffsetY += dx * 0.008;
      dragOffsetX = THREE.MathUtils.clamp(dragOffsetX + dy * 0.004, -0.22, 0.25);
      requestRender();
    };

    const handlePointerUp = (e: PointerEvent) => {
      isDragging = false;
      if (renderer.domElement.hasPointerCapture(e.pointerId)) {
        renderer.domElement.releasePointerCapture(e.pointerId);
      }
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };

    const handleContextRestored = () => {
      setWebglFailed(false);
      requestRender();
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener(
      'webglcontextrestored',
      handleContextRestored
    );

    return () => {
      disposed = true;
      requestRenderRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);

      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener(
        'webglcontextlost',
        handleContextLost
      );
      renderer.domElement.removeEventListener(
        'webglcontextrestored',
        handleContextRestored
      );

      for (const d of disposables) {
        d.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [scrollRangePx]);

  return (
    <div
      ref={containerRef}
      data-testid="coffee-cup-3d"
      data-cup-rotation={rotationDeg}
      className="relative w-full h-full min-h-[300px] lg:min-h-[480px] select-none cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D ceramic coffee cup that rotates as you scroll"
    >
      {webglFailed ? (
        <div className="flex h-full w-full items-center justify-center p-8">
          <img
            src="/assets/aistudio/drink_signature_latte_1796673079140_f2c9129e.jpg"
            alt="Bean & Bloom ceramic latte cup with rosetta art"
            referrerPolicy="no-referrer"
            className="max-h-[420px] w-auto rounded-2xl object-cover shadow-sm"
          />
        </div>
      ) : (
        <div ref={mountRef} className="relative z-10 w-full h-full" />
      )}
    </div>
  );
}
