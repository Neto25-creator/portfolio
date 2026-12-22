import * as THREE from 'three';

export interface KineticFieldState {
  scrollProgress: number; // 0..1 across entire page
  scrollVelocity: number; // raw lenis velocity
}

/**
 * Zero-GC, single-canvas WebGL background engineered per imersiveSkill.md:
 * - Sculptural dark liquid-metal sphere deformed by 3D simplex noise + mouse ripples in Vertex Shader
 * - GPU-only 3,200-particle field morphing seamlessly between the sculpture surface (Hero & Contact)
 *   and a velocity-reactive deep-space constellation (middle sections)
 * - Direct WebGLRenderer (no heavy EffectComposer, no transmission, DPR capped <= 1.5) -> locked 60fps
 */
export class KineticField {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;

  private sculptureMesh: THREE.Mesh;
  private sculptureMat: THREE.ShaderMaterial;
  private particlePoints: THREE.Points;
  private particleMat: THREE.ShaderMaterial;

  private rafId = 0;
  private lastTime = performance.now();
  private elapsed = 0;
  private reducedMotion = false;

  // Pre-allocated mutable state (Zero-GC in rAF)
  private targetMouse = new THREE.Vector2(0, 0);
  private smoothMouse = new THREE.Vector2(0, 0);
  private targetScroll = 0;
  private smoothScroll = 0;
  private targetVelocity = 0;
  private smoothVelocity = 0;
  private introProgress = 0;
  private introStarted = false;

  constructor(container: HTMLElement) {
    this.container = container;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const isMobile = width < 768;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.25 : 1.5));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 30);
    this.camera.position.set(0, 0, isMobile ? 6.2 : 4.9);

    // -----------------------------------------------------------------------
    // 1. LIQUID DARK-METAL SCULPTURE (Vertex-displaced Icosahedron + Fresnel)
    // -----------------------------------------------------------------------
    const detail = isMobile ? 28 : 56;
    const sculptGeo = new THREE.IcosahedronGeometry(1.52, detail);

    this.sculptureMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: true,
      uniforms: {
        uTime: { value: 0.0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uVelocity: { value: 0.0 },
        uDisperse: { value: 0.0 },
        uAlpha: { value: 1.0 },
      },
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform vec2 uMouse;
        uniform float uVelocity;
        uniform float uDisperse;

        varying vec3 vNormalWorld;
        varying vec3 vWorldPos;
        varying float vDisplacement;

        // Compact 3D simplex-like trigonometric gradient noise (fast & smooth on all GPUs)
        float hash31(vec3 p) {
          p = fract(p * 0.1031);
          p += dot(p, p.yzx + 33.33);
          return fract((p.x + p.y) * p.z);
        }

        float noise3D(vec3 p) {
          vec3 i = floor(p);
          vec3 f = fract(p);
          vec3 u = f * f * (3.0 - 2.0 * f);

          float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
          float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
          float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
          float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
          float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
          float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
          float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
          float n111 = hash31(i + vec3(1.0, 1.0, 1.0));

          float nx00 = mix(n000, n100, u.x);
          float nx10 = mix(n010, n110, u.x);
          float nx01 = mix(n001, n101, u.x);
          float nx11 = mix(n011, n111, u.x);

          float nxy0 = mix(nx00, nx10, u.y);
          float nxy1 = mix(nx01, nx11, u.y);
          return mix(nxy0, nxy1, u.z);
        }

        float evalDisp(vec3 p) {
          float t = uTime * 0.34;
          vec3 q = p * 1.35 + vec3(t, -t * 0.65, t * 0.45);
          float n1 = noise3D(q) - 0.5;
          float n2 = noise3D(p * 2.75 - vec3(t * 0.8, t * 0.5, -t * 0.7)) - 0.5;
          float wave = n1 * 0.42 + n2 * 0.16;

          // Mouse pointer magnetic ripple
          vec3 pointerDir = normalize(vec3(uMouse.x * 1.4, uMouse.y * 1.4, 1.0));
          float align = max(0.0, dot(normalize(p), pointerDir));
          float mouseBump = pow(align, 4.0) * 0.24 * sin(uTime * 2.4 - align * 5.0);

          // Scroll velocity stretch
          float velBump = clamp(abs(uVelocity), 0.0, 1.5) * 0.14 * sin(p.y * 4.0 + uTime * 2.0);
          return wave + mouseBump + velBump;
        }

        void main() {
          vec3 dir = normalize(position);
          float d = evalDisp(dir);
          vDisplacement = d;

          // Finite-difference normal recalculation for crisp liquid chrome reflections
          float eps = 0.035;
          vec3 t1 = normalize(abs(dir.y) < 0.9 ? cross(dir, vec3(0.0, 1.0, 0.0)) : cross(dir, vec3(1.0, 0.0, 0.0)));
          vec3 t2 = cross(dir, t1);

          vec3 p0 = position + dir * d;
          vec3 p1 = (dir + t1 * eps) * (length(position) + evalDisp(normalize(dir + t1 * eps)));
          vec3 p2 = (dir + t2 * eps) * (length(position) + evalDisp(normalize(dir + t2 * eps)));
          vec3 perturbedNormal = normalize(cross(p1 - p0, p2 - p0));

          // Expand gently as it dissolves into particles
          vec3 finalPos = p0 * (1.0 + uDisperse * 0.35);

          vec4 worldPos = modelMatrix * vec4(finalPos, 1.0);
          vWorldPos = worldPos.xyz;
          vNormalWorld = normalize(mat3(modelMatrix) * perturbedNormal);

          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: /* glsl */ `
        precision mediump float;

        uniform float uAlpha;
        uniform vec2 uMouse;

        varying vec3 vNormalWorld;
        varying vec3 vWorldPos;
        varying float vDisplacement;

        void main() {
          vec3 N = normalize(vNormalWorld);
          vec3 V = normalize(cameraPosition - vWorldPos);

          // Dual dramatic monochrome studio lights (top-right key + bottom-left silver rim)
          vec3 L1 = normalize(vec3(2.2 + uMouse.x * 1.4, 2.6 + uMouse.y * 1.2, 2.4));
          vec3 L2 = normalize(vec3(-2.8, -1.5, 1.2));

          float diff1 = max(dot(N, L1), 0.0);
          float diff2 = max(dot(N, L2), 0.0);

          vec3 H1 = normalize(L1 + V);
          vec3 H2 = normalize(L2 + V);
          float spec1 = pow(max(dot(N, H1), 0.0), 42.0);
          float spec2 = pow(max(dot(N, H2), 0.0), 18.0);

          // Razor-sharp Fresnel silver rim
          float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.1);

          // Deep obsidian liquid metal base with bright white/silver highlights
          vec3 base = vec3(0.035, 0.037, 0.045);
          vec3 col = base;
          col += vec3(0.22, 0.23, 0.26) * diff1;
          col += vec3(0.10, 0.11, 0.14) * diff2;
          col += vec3(1.0, 1.0, 1.0) * spec1 * 0.92;
          col += vec3(0.75, 0.8, 0.9) * spec2 * 0.32;
          col += vec3(0.92, 0.95, 1.0) * fresnel * 0.78;

          // Subtle topographical contour highlight on displacement crests
          float ridge = smoothstep(0.14, 0.28, vDisplacement);
          col += vec3(0.22) * ridge;

          gl_FragColor = vec4(col, clamp(uAlpha, 0.0, 1.0));
        }
      `,
    });

    this.sculptureMesh = new THREE.Mesh(sculptGeo, this.sculptureMat);
    this.scene.add(this.sculptureMesh);

    // -----------------------------------------------------------------------
    // 2. GPU MORPHING PARTICLE FIELD (Surface -> Scattered Constellation)
    // -----------------------------------------------------------------------
    const count = isMobile ? 1400 : 3200;
    const surfacePos = new Float32Array(count * 3);
    const scatteredPos = new Float32Array(count * 3);
    const seeds = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      // Fibonacci sphere distribution on the sculpture shell
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 1.62 + (Math.random() - 0.5) * 0.18;

      surfacePos[i * 3 + 0] = r * Math.sin(phi) * Math.cos(theta);
      surfacePos[i * 3 + 1] = r * Math.cos(phi);
      surfacePos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      // Deep wide field for middle scroll sections
      const spreadR = 2.6 + Math.random() * 5.2;
      const a1 = Math.random() * Math.PI * 2;
      const a2 = (Math.random() - 0.5) * Math.PI;
      scatteredPos[i * 3 + 0] = Math.cos(a1) * Math.cos(a2) * spreadR * 1.25;
      scatteredPos[i * 3 + 1] = Math.sin(a2) * spreadR * 0.95;
      scatteredPos[i * 3 + 2] = Math.sin(a1) * Math.cos(a2) * spreadR * 0.85 - 1.2;

      seeds[i * 3 + 0] = Math.random() * 6.2831;
      seeds[i * 3 + 1] = 0.5 + Math.random() * 1.1;
      seeds[i * 3 + 2] = 1.2 + Math.random() * 2.2;
    }

    const partGeo = new THREE.BufferGeometry();
    partGeo.setAttribute('position', new THREE.BufferAttribute(surfacePos, 3));
    partGeo.setAttribute('aScattered', new THREE.BufferAttribute(scatteredPos, 3));
    partGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3));

    this.particleMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0.0 },
        uDisperse: { value: 0.0 },
        uVelocity: { value: 0.0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 1.5) },
        uOpacity: { value: 0.85 },
      },
      vertexShader: /* glsl */ `
        attribute vec3 aScattered;
        attribute vec3 aSeed;

        uniform float uTime;
        uniform float uDisperse;
        uniform float uVelocity;
        uniform float uPixelRatio;

        varying float vAlpha;

        void main() {
          // Smooth morph from sphere shell to wide deep-space field
          float m = smoothstep(0.0, 1.0, uDisperse);
          vec3 pos = mix(position, aScattered, m);

          // Swirl rotation during transition
          float angle = (1.0 - abs(m * 2.0 - 1.0)) * 1.45 * aSeed.y + uTime * 0.06;
          float c = cos(angle);
          float s = sin(angle);
          pos.xz = mat2(c, -s, s, c) * pos.xz;

          // Subtle organic drift + vertical stretch proportional to Lenis scroll velocity
          pos.y += sin(uTime * 0.5 * aSeed.y + aSeed.x) * 0.08;
          pos.y -= clamp(uVelocity, -2.5, 2.5) * 0.22 * (0.3 + 0.7 * m);

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPosition;

          float depthScale = 4.2 / max(1.2, -mvPosition.z);
          gl_PointSize = aSeed.z * uPixelRatio * depthScale;

          float twinkle = 0.55 + 0.45 * sin(uTime * 1.4 * aSeed.y + aSeed.x);
          // Brighter when dispersed, subtle halo around sculpture when assembled
          vAlpha = twinkle * (0.28 + 0.52 * m);
        }
      `,
      fragmentShader: /* glsl */ `
        precision mediump float;
        uniform float uOpacity;
        varying float vAlpha;

        void main() {
          vec2 d = gl_PointCoord - vec2(0.5);
          // Crisp square/pixel-precision brutalist particle with soft core
          float dist = max(abs(d.x), abs(d.y));
          float alpha = (1.0 - smoothstep(0.22, 0.5, dist)) * vAlpha * uOpacity;
          if (alpha < 0.01) discard;
          gl_FragColor = vec4(0.95, 0.97, 1.0, alpha);
        }
      `,
    });

    this.particlePoints = new THREE.Points(partGeo, this.particleMat);
    this.particlePoints.frustumCulled = false;
    this.scene.add(this.particlePoints);

    window.addEventListener('resize', this.handleResize);
    window.addEventListener('pointermove', this.handlePointerMove, { passive: true });

    this.animate();
  }

  public triggerIntro(): void {
    this.introStarted = true;
  }

  public updateScroll(progress: number, velocity: number): void {
    this.targetScroll = THREE.MathUtils.clamp(progress, 0, 1);
    this.targetVelocity = THREE.MathUtils.clamp(velocity * 0.035, -2.5, 2.5);
  }

  private handleResize = (): void => {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    const isMobile = width < 768;

    this.camera.aspect = width / height;
    this.camera.position.z = isMobile ? 6.2 : 4.9;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.25 : 1.5));
    this.particleMat.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 1.5);
  };

  private handlePointerMove = (e: PointerEvent): void => {
    this.targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.targetMouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  };

  private animate = (): void => {
    this.rafId = requestAnimationFrame(this.animate);

    const now = performance.now();
    const delta = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    if (!this.reducedMotion) {
      this.elapsed += delta;
    }

    const fMouse = 1 - Math.pow(1 - 0.075, delta * 60);
    const fScroll = 1 - Math.pow(1 - 0.1, delta * 60);
    const fVel = 1 - Math.pow(1 - 0.12, delta * 60);

    if (this.introStarted && this.introProgress < 1) {
      this.introProgress = Math.min(1, this.introProgress + delta * 1.15);
    }

    this.smoothMouse.x += (this.targetMouse.x - this.smoothMouse.x) * fMouse;
    this.smoothMouse.y += (this.targetMouse.y - this.smoothMouse.y) * fMouse;
    this.smoothScroll += (this.targetScroll - this.smoothScroll) * fScroll;
    this.smoothVelocity += (this.targetVelocity - this.smoothVelocity) * fVel;
    this.targetVelocity *= Math.pow(0.86, delta * 60);

    // Sculpture presence: full in Hero (0..0.14), dissolves into particles (0.14..0.24),
    // stays dispersed through middle sections, reassembles smoothly in Contact (0.86..0.98)
    const heroOut = THREE.MathUtils.smoothstep(this.smoothScroll, 0.08, 0.22);
    const contactIn = THREE.MathUtils.smoothstep(this.smoothScroll, 0.84, 0.96);
    const disperse = THREE.MathUtils.clamp(heroOut * (1 - contactIn), 0, 1);

    const sculptureAlpha = (1 - disperse * 1.18) * this.introProgress;
    this.sculptureMesh.visible = sculptureAlpha > 0.01;

    if (this.sculptureMesh.visible) {
      const introScale = 0.72 + 0.28 * (1 - Math.pow(1 - this.introProgress, 3));
      this.sculptureMesh.scale.setScalar(introScale);
      this.sculptureMesh.rotation.y = this.elapsed * 0.18 + this.smoothMouse.x * 0.45;
      this.sculptureMesh.rotation.x = Math.sin(this.elapsed * 0.14) * 0.15 - this.smoothMouse.y * 0.3;

      this.sculptureMat.uniforms.uTime.value = this.elapsed;
      this.sculptureMat.uniforms.uMouse.value.copy(this.smoothMouse);
      this.sculptureMat.uniforms.uVelocity.value = this.smoothVelocity;
      this.sculptureMat.uniforms.uDisperse.value = disperse;
      this.sculptureMat.uniforms.uAlpha.value = Math.max(0, sculptureAlpha);
    }

    this.particleMat.uniforms.uTime.value = this.elapsed;
    this.particleMat.uniforms.uDisperse.value = disperse;
    this.particleMat.uniforms.uVelocity.value = this.smoothVelocity;
    this.particleMat.uniforms.uOpacity.value = 0.85 * this.introProgress;

    // Gentle camera parallax with pointer
    this.camera.position.x = this.smoothMouse.x * 0.28;
    this.camera.position.y = this.smoothMouse.y * 0.18;
    this.camera.lookAt(0, 0, 0);

    this.renderer.render(this.scene, this.camera);
  };

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('pointermove', this.handlePointerMove);

    this.sculptureMesh.geometry.dispose();
    this.sculptureMat.dispose();
    this.particlePoints.geometry.dispose();
    this.particleMat.dispose();
    this.renderer.dispose();

    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
