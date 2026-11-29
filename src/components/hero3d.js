/**
 * Cena WebGL 3D Metálica do Hero (`index.html`) — CCS 2027
 * Importa `three` e `RoomEnvironment` exclusivamente via dynamic import()
 * apenas quando Eco Mode está OFF em `index.html`.
 */

let activeRunId = 0;
let activeCleanup = null;

export async function initHero3D(containerEl) {
  const runId = ++activeRunId;
  destroyHero3DInstanceOnly();

  if (!containerEl || typeof window === 'undefined') return null;

  let THREE;
  let RoomEnvironment;
  try {
    const [threeMod, roomMod] = await Promise.all([
      import('three'),
      import('three/examples/jsm/environments/RoomEnvironment.js'),
    ]);
    THREE = threeMod;
    RoomEnvironment = roomMod.RoomEnvironment;
  } catch (err) {
    console.warn('Hero 3D dynamic load skipped:', err);
    return null;
  }

  if (runId !== activeRunId || !containerEl.isConnected) {
    return null;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    // WebGL indisponível (fallback silencioso)
    return null;
  }

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(pixelRatio);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.setClearColor(0x000000, 0);

  const canvas = renderer.domElement;
  canvas.id = 'ccs-hero-3d-canvas';
  canvas.className = 'relative z-10 block w-full h-full pointer-events-none';
  canvas.style.opacity = '0';
  containerEl.appendChild(canvas);

  const scene = new THREE.Scene();
  const initialRect = containerEl.getBoundingClientRect();
  const width = Math.max(1, initialRect.width || window.innerWidth);
  const height = Math.max(1, initialRect.height || window.innerHeight);
  renderer.setSize(width, height, false);

  const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 40);
  camera.position.set(0, 0, width < 1024 ? 7.0 : 6.2);

  // Studio Environment PMREM
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRenderTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envRenderTarget.texture;

  // Iluminação de estúdio: recorte branco frio + lateral Mint/Ciano + preenchimento Forest
  const rimLight = new THREE.DirectionalLight(0xf4f9ff, 2.7);
  rimLight.position.set(3.6, 4.4, 3.8);
  scene.add(rimLight);

  const mintKeyLight = new THREE.DirectionalLight(0x4ade80, 3.1);
  mintKeyLight.position.set(4.5, -0.4, 2.6);
  scene.add(mintKeyLight);

  const cyanRimLight = new THREE.PointLight(0x34d399, 5.5, 14);
  cyanRimLight.position.set(2.4, 1.8, 3.2);
  scene.add(cyanRimLight);

  const forestFillLight = new THREE.DirectionalLight(0x0f5132, 2.2);
  forestFillLight.position.set(-4.2, -2.6, 2.5);
  scene.add(forestFillLight);

  // ── Monograma Arquitetónico Esculpido CCS/UPL ──
  const rootGroup = new THREE.Group();
  const innerGroup = new THREE.Group();
  scene.add(rootGroup);

  const geometries = [];
  const materials = [];

  const titaniumMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x9aa4af,
    metalness: 0.94,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.38,
  });
  materials.push(titaniumMaterial);

  const emeraldMetalMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x3b6e5c,
    metalness: 0.94,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.48,
  });
  materials.push(emeraldMetalMaterial);

  // Peça 1: Arco arquitetónico aberto (C-Monogram CCS)
  const archShape = new THREE.Shape();
  const outerR = 1.24;
  const innerR = 0.74;
  const gapAngle = 0.48; // abertura elegante à direita
  archShape.absarc(0, 0, outerR, gapAngle, Math.PI * 2 - gapAngle, false);
  archShape.lineTo(Math.cos(Math.PI * 2 - gapAngle) * innerR, Math.sin(Math.PI * 2 - gapAngle) * innerR);
  archShape.absarc(0, 0, innerR, Math.PI * 2 - gapAngle, gapAngle, true);
  archShape.closePath();

  const archGeom = new THREE.ExtrudeGeometry(archShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.085,
    bevelSize: 0.065,
    bevelSegments: 5,
    curveSegments: 56,
  });
  archGeom.translate(0, 0, -0.17);
  geometries.push(archGeom);

  const archMesh = new THREE.Mesh(archGeom, titaniumMaterial);
  innerGroup.add(archMesh);

  // Peça 2: Lâmina / folha geométrica central esculpida
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, -0.58);
  bladeShape.quadraticCurveTo(0.48, -0.18, 0.42, 0.56);
  bladeShape.quadraticCurveTo(-0.08, 0.34, -0.34, -0.1);
  bladeShape.quadraticCurveTo(-0.22, -0.45, 0, -0.58);
  bladeShape.closePath();

  const bladeGeom = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.075,
    bevelSize: 0.05,
    bevelSegments: 5,
    curveSegments: 36,
  });
  bladeGeom.translate(0, 0, -0.13);
  geometries.push(bladeGeom);

  const bladeMesh = new THREE.Mesh(bladeGeom, emeraldMetalMaterial);
  bladeMesh.position.set(0.06, 0.02, 0.06);
  bladeMesh.rotation.z = -0.16;
  innerGroup.add(bladeMesh);

  // Peça 3: Prisma nodal superior na abertura (accent orbital UPL)
  const prismShape = new THREE.Shape();
  prismShape.moveTo(0, 0.22);
  prismShape.lineTo(0.2, 0);
  prismShape.lineTo(0, -0.22);
  prismShape.lineTo(-0.2, 0);
  prismShape.closePath();

  const prismGeom = new THREE.ExtrudeGeometry(prismShape, {
    depth: 0.2,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.04,
    bevelSegments: 5,
  });
  prismGeom.translate(0, 0, -0.1);
  geometries.push(prismGeom);

  const prismMesh = new THREE.Mesh(prismGeom, titaniumMaterial);
  prismMesh.position.set(0.95, 0, 0.02);
  prismMesh.rotation.y = 0.25;
  innerGroup.add(prismMesh);

  // Centragem geométrica exata do conjunto composto em (0, 0, 0)
  const bounds = new THREE.Box3().setFromObject(innerGroup);
  const center = bounds.getCenter(new THREE.Vector3());
  innerGroup.position.sub(center);
  rootGroup.add(innerGroup);

  // Estado animado externamente pelo ScrollTrigger do GSAP
  const scrollState = {
    posX: 0,
    posY: 0,
    posZ: -3,
    rotX: 0,
    rotY: -0.4,
    rotZ: 0,
    scale: 0.2,
    opacity: 0,
  };

  let targetPointerX = 0;
  let targetPointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;
  let idleFloatAngle = 0;
  let rafId = null;

  const hoverFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const onPointerMove = e => {
    if (!hoverFine) return;
    targetPointerX = (e.clientX / window.innerWidth) * 2 - 1;
    targetPointerY = (e.clientY / window.innerHeight) * 2 - 1;
  };
  if (hoverFine) {
    window.addEventListener('pointermove', onPointerMove, { passive: true });
  }

  const updateCameraAspect = (w, h) => {
    const safeW = Math.max(1, w);
    const safeH = Math.max(1, h);
    camera.aspect = safeW / safeH;
    // Ajustar distância para manter o emblema enquadrado com respiro superior/inferior
    camera.position.z = safeW < 1024 ? 7.0 : 6.2;
    camera.updateProjectionMatrix();
    renderer.setSize(safeW, safeH, false);
  };

  const resizeObserver = new ResizeObserver(entries => {
    for (const entry of entries) {
      updateCameraAspect(entry.contentRect.width, entry.contentRect.height);
    }
  });
  resizeObserver.observe(containerEl);

  const tick = () => {
    rafId = requestAnimationFrame(tick);

    idleFloatAngle += 0.014;
    smoothPointerX += (targetPointerX - smoothPointerX) * 0.06;
    smoothPointerY += (targetPointerY - smoothPointerY) * 0.06;

    const floatY = Math.sin(idleFloatAngle) * 0.05;
    rootGroup.position.set(scrollState.posX, scrollState.posY + floatY, scrollState.posZ);
    rootGroup.rotation.set(
      scrollState.rotX + smoothPointerY * 0.16,
      scrollState.rotY + smoothPointerX * 0.22,
      scrollState.rotZ
    );
    rootGroup.scale.setScalar(Math.max(0.001, scrollState.scale));
    prismMesh.rotation.z = idleFloatAngle * 0.35;

    const targetOpacity = Math.max(0, Math.min(1, scrollState.opacity));
    canvas.style.opacity = String(targetOpacity);

    if (targetOpacity > 0.005) {
      renderer.render(scene, camera);
    }
  };
  rafId = requestAnimationFrame(tick);

  activeCleanup = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    resizeObserver.disconnect();
    if (hoverFine) {
      window.removeEventListener('pointermove', onPointerMove);
    }

    geometries.forEach(g => g.dispose());
    materials.forEach(m => m.dispose());

    roomEnv.traverse(obj => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
        else obj.material.dispose();
      }
    });

    envRenderTarget.dispose();
    pmremGenerator.dispose();
    renderer.dispose();

    if (canvas.parentNode) {
      canvas.parentNode.removeChild(canvas);
    }
  };

  return {
    state: scrollState,
    destroy: destroyHero3D,
  };
}

function destroyHero3DInstanceOnly() {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }
}

export function destroyHero3D() {
  activeRunId += 1;
  destroyHero3DInstanceOnly();
}
