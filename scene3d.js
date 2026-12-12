import * as THREE from "./assets/vendor/three.module.min.js";

/* ============================================================================
   SHARDECOR v4 — WEBGL2 SHADERGRADIENT + LIQUID-CHROME SCULPTURAL HERO
   - Zero empty 3D rooms, zero blurry 3D photo boxes.
   - WebGL does only what WebGL excels at:
     1) Full-bleed volumetric GLSL ShaderGradient (fluid silk velvet waves)
     2) Sculptural 3D Liquid-Chrome & Crystal Centerpiece in the Hero that
        breathes organically, follows the cursor, and sweeps smoothly on scroll
     3) Delicate floating champagne dust bokeh in depth
   ============================================================================ */

function buildStudioEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0c090c);

  const lights = [
    { pos: [0, 9, 4], rot: [Math.PI / 2, 0, 0], scale: [18, 8, 1], color: 0xffe8c8, mult: 3.4 },
    { pos: [-10, 4, 2], rot: [0, Math.PI / 2, 0], scale: [14, 10, 1], color: 0xb82942, mult: 2.3 },
    { pos: [10, 3, -2], rot: [0, -Math.PI / 2, 0], scale: [14, 10, 1], color: 0xf2cfa0, mult: 2.8 },
    { pos: [0, -7, 2], rot: [-Math.PI / 2, 0, 0], scale: [20, 20, 1], color: 0x26151c, mult: 1.4 },
    { pos: [0, 2, -10], rot: [0, 0, 0], scale: [18, 10, 1], color: 0x6e1d30, mult: 2.0 }
  ];

  const geo = new THREE.PlaneGeometry(1, 1);
  lights.forEach((l) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(l.color).multiplyScalar(l.mult),
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...l.pos);
    mesh.rotation.set(...l.rot);
    mesh.scale.set(...l.scale);
    envScene.add(mesh);
  });

  const envTex = pmrem.fromScene(envScene, 0.035).texture;
  pmrem.dispose();
  geo.dispose();
  return envTex;
}

const SILK_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uMouse;
  varying vec2 vUv;
  varying float vWave;
  varying float vCrest;

  vec3 mod289(vec3 x){ return x - floor(x * (1.0/289.0)) * 289.0; }
  vec4 mod289(vec4 x){ return x - floor(x * (1.0/289.0)) * 289.0; }
  vec4 permute(vec4 x){ return mod289(((x*34.0)+1.0)*x); }
  vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v){
    const vec2 C = vec2(1.0/6.0, 1.0/3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0)*2.0 + 1.0;
    vec4 s1 = floor(b1)*2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }

  void main() {
    vUv = uv;
    vec3 pos = position;
    float t = uTime * 0.22;
    float n1 = snoise(vec3(pos.x * 0.14 + uMouse.x * 0.28, pos.y * 0.16 - uScroll * 1.6, t));
    float n2 = snoise(vec3(pos.x * 0.30 - t * 0.5, pos.y * 0.22 + uMouse.y * 0.22, t * 0.7));
    float w = n1 * 1.45 + n2 * 0.55;
    pos.z += w;
    vWave = w;
    vCrest = n2;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const SILK_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  varying vec2 vUv;
  varying float vWave;
  varying float vCrest;

  void main() {
    // Rich smoked espresso, deep burgundy velvet, and warm muted champagne silk
    vec3 base      = vec3(0.055, 0.045, 0.058);
    vec3 velvet    = vec3(0.36, 0.075, 0.14);
    vec3 champagne = vec3(0.68, 0.52, 0.35);
    vec3 slate     = vec3(0.11, 0.13, 0.15);

    float fold = smoothstep(-1.7, 1.7, vWave);
    float sheen = pow(smoothstep(0.05, 0.95, sin(vUv.x * 4.5 + vWave * 0.9 + uTime * 0.28) * 0.5 + 0.5), 2.4);

    // Subtle atmospheric shift through the page (never blinding, always balanced)
    vec3 mid = mix(velvet, slate, smoothstep(0.20, 0.52, uScroll) * (1.0 - smoothstep(0.65, 0.90, uScroll)));
    vec3 col = mix(base, mid, fold * 0.72);
    col = mix(col, champagne, sheen * fold * 0.42 + max(0.0, vCrest) * 0.08);

    // Soft editorial vignette
    float rad = length((vUv - 0.5) * vec2(1.4, 1.25));
    col *= smoothstep(1.22, 0.18, rad);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function initShaderWorld() {
  const canvas = document.getElementById("shader-canvas");
  if (!canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance"
    });
  } catch (e) {
    return null;
  }

  function getViewportSize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    return { w: Math.max(1, w), h: Math.max(1, h) };
  }

  let { w: lastW, h: lastH } = getViewportSize();
  const isMobileInit = lastW <= 768;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileInit ? 1.25 : 2));
  renderer.setSize(lastW, lastH, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0d0a0d);
  scene.environment = buildStudioEnvMap(renderer);

  const camera = new THREE.PerspectiveCamera(40, lastW / lastH, 0.1, 80);
  camera.position.set(0, 0, 9.2);

  /* Studio lights for the Liquid-Chrome Sculpture */
  scene.add(new THREE.AmbientLight(0xfff0dc, 0.35));

  const key = new THREE.DirectionalLight(0xffe7c8, 2.2);
  key.position.set(6, 7, 8);
  scene.add(key);

  const rim = new THREE.PointLight(0xd13350, 22, 24, 1.4);
  rim.position.set(-5, -2, 4);
  scene.add(rim);

  /* 1. Full-bleed ShaderGradient 3D Silk Backdrop */
  const silkGeo = isMobileInit
    ? new THREE.PlaneGeometry(34, 22, 40, 28)
    : new THREE.PlaneGeometry(34, 22, 96, 64);
  const silkMat = new THREE.ShaderMaterial({
    vertexShader: SILK_VERT,
    fragmentShader: SILK_FRAG,
    uniforms: {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) }
    },
    depthWrite: false
  });
  const silk = new THREE.Mesh(silkGeo, silkMat);
  silk.position.set(0, 0, -6.5);
  scene.add(silk);

  /* 2. Hero Sculptural Liquid-Chrome & Crystal Centerpiece (liquid-logo aesthetic) */
  const heroObj = new THREE.Group();
  heroObj.position.set(lastW < 960 ? 0.0 : 2.35, 0.1, 0);
  scene.add(heroObj);

  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4dec4,
    metalness: 0.98,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.85
  });

  // On mobile, avoid double-pass full-screen transmission render target to stay locked at 60fps
  const crystalMat = isMobileInit
    ? new THREE.MeshPhysicalMaterial({
        color: 0xfff5e8,
        metalness: 0.25,
        roughness: 0.04,
        transparent: true,
        opacity: 0.42,
        clearcoat: 1.0,
        envMapIntensity: 2.3,
        depthWrite: false
      })
    : new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 0.04,
        roughness: 0.03,
        transmission: 0.94,
        ior: 1.52,
        thickness: 1.4,
        clearcoat: 1.0,
        envMapIntensity: 2.0
      });

  // Sculptural fluid champagne-chrome knot
  const mainSculpture = new THREE.Mesh(
    isMobileInit
      ? new THREE.TorusKnotGeometry(1.42, 0.34, 110, 24, 2, 3)
      : new THREE.TorusKnotGeometry(1.42, 0.34, 220, 44, 2, 3),
    chromeMat
  );
  heroObj.add(mainSculpture);

  // Outer sleek optical crystal halo
  const crystalHalo = new THREE.Mesh(
    isMobileInit
      ? new THREE.TorusGeometry(2.25, 0.095, 18, 72)
      : new THREE.TorusGeometry(2.25, 0.095, 36, 140),
    crystalMat
  );
  crystalHalo.rotation.set(0.65, 0.35, 0);
  heroObj.add(crystalHalo);

  // Subtle orbiting champagne pearls
  const pearlGeo = new THREE.SphereGeometry(0.10, isMobileInit ? 14 : 28, isMobileInit ? 14 : 28);
  const pearls = [];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const m = new THREE.Mesh(pearlGeo, i % 2 === 0 ? chromeMat : crystalMat);
    m.scale.setScalar(0.65 + (i % 3) * 0.3);
    m.userData = { a, r: 2.55 + (i % 2) * 0.3, y: ((i % 3) - 1) * 0.55, s: 0.32 + i * 0.04 };
    heroObj.add(m);
    pearls.push(m);
  }

  /* 3. Delicate floating ambient bokeh dust */
  const count = isMobileInit ? 90 : 220;
  const posArr = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    posArr[i * 3] = (Math.random() - 0.5) * 20;
    posArr[i * 3 + 1] = (Math.random() - 0.5) * 12;
    posArr[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xf4d8b0,
    size: 0.045,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  /* Input tracking */
  const mouse = new THREE.Vector2(0, 0);
  const mouseSmooth = new THREE.Vector2(0, 0);
  let scrollNorm = 0;
  let scrollSmooth = 0;
  let maxScrollDoc = 1;
  let paused = false;

  function cacheScrollBounds() {
    maxScrollDoc = Math.max(1, document.documentElement.scrollHeight - lastH);
  }

  function updateScroll() {
    scrollNorm = Math.min(1, Math.max(0, window.scrollY / maxScrollDoc));
  }

  cacheScrollBounds();
  window.addEventListener("load", () => {
    cacheScrollBounds();
    updateScroll();
  });
  window.addEventListener("scroll", updateScroll, { passive: true });
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType && e.pointerType !== "mouse") return;
    if (window.innerWidth <= 768) return;
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  }, { passive: true });

  function handleResize() {
    const { w, h } = getViewportSize();
    if (w === lastW && h === lastH) return;
    // Ignore mobile browser address-bar show/hide height jitter to prevent GPU buffer reallocation freeze on scroll
    if (isMobileInit && w === lastW && Math.abs(h - lastH) < 180) return;
    lastW = w;
    lastH = h;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileInit ? 1.25 : 2));
    cacheScrollBounds();
    updateScroll();
  }

  window.addEventListener("resize", handleResize);
  window.addEventListener("orientationchange", () => {
    window.setTimeout(handleResize, 200);
  });

  const clock = new THREE.Clock();

  function animate() {
    window.requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    if (!paused) {
      const isMobile = lastW <= 768;
      const isCompact = lastW < 960;

      if (isMobile) {
        mouse.set(0, 0);
        mouseSmooth.set(0, 0);
      } else {
        mouseSmooth.lerp(mouse, 0.06);
      }
      scrollSmooth += (scrollNorm - scrollSmooth) * (isMobile ? 0.28 : 0.08);

      silkMat.uniforms.uTime.value = t;
      silkMat.uniforms.uScroll.value = scrollSmooth;
      silkMat.uniforms.uMouse.value.copy(mouseSmooth);

      // Smoothly lift & scale the 3D Hero Sculpture out of view as you descend into the crisp photo gallery
      const heroExit = Math.min(1, window.scrollY / Math.max(1, lastH * 0.95));

      let baseX = 2.35;
      let baseY = 0.1;
      let baseZ = 0.0;
      let baseScale = 1.0;

      if (isMobile) {
        const halfH = camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
        const halfW = halfH * camera.aspect;
        baseX = 0.0;
        baseY = 0.15;
        baseZ = -0.5;
        baseScale = Math.min(0.58, Math.max(0.42, halfW / 2.95));
      } else if (isCompact) {
        baseX = 0.0;
        baseScale = 0.68;
      }

      const pointerShiftX = isMobile ? 0 : mouseSmooth.x * 0.35;
      const pointerShiftY = isMobile ? 0 : mouseSmooth.y * 0.25;

      heroObj.position.x = baseX + pointerShiftX;
      heroObj.position.y = baseY + heroExit * 5.8 + pointerShiftY;
      heroObj.position.z = baseZ + heroExit * 2.5;
      heroObj.scale.setScalar(baseScale * (1 + heroExit * 0.22));
      heroObj.visible = heroExit < 0.98;

      if (heroObj.visible) {
        mainSculpture.rotation.x = t * 0.20 + mouseSmooth.y * 0.45;
        mainSculpture.rotation.y = t * 0.28 + mouseSmooth.x * 0.55;
        crystalHalo.rotation.z = -t * 0.18;
        crystalHalo.rotation.x = 0.65 + Math.sin(t * 0.32) * 0.18;

        pearls.forEach((p) => {
          const a = p.userData.a + t * p.userData.s;
          p.position.set(
            Math.cos(a) * p.userData.r,
            Math.sin(a * 1.3) * 0.65 + p.userData.y,
            Math.sin(a) * 0.85
          );
        });
      }

      dust.rotation.y = t * 0.015;
      dust.position.y = scrollSmooth * 2.2;
    }

    renderer.render(scene, camera);
  }

  updateScroll();
  animate();

  return {
    togglePause() {
      paused = !paused;
      return paused;
    }
  };
}
