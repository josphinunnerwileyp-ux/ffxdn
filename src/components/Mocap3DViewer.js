// 按需懒加载的真实动捕 3D 模型播放器（仅用于支持 AssiamahS/opengym3d CC0/Mixamo .glb 动捕的动作）
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const OPENGYM3D_GLB_BASE = 'https://assiamahs.github.io/opengym3d/assets/';

class Mocap3DViewerEngine {
  constructor() {
    this.container = null;
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.controls = null;
    this.rafId = null;
    this.clock = new THREE.Clock();
    this.mixer = null;
    this.modelRoot = null;
    this.playing = true;
    this.speed = 1.0;
    this.resizeObserver = null;
  }

  async mount(container, opengym3dId) {
    this.dispose();
    this.container = container;
    this.playing = true;
    this.speed = 1.0;

    const width = Math.max(container.clientWidth || 320, 260);
    const height = 240;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = true;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    container.innerHTML = '';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b1118);

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.05, 30);
    this.camera.position.set(1.75, 1.45, 2.25);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, 0.9, 0);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 0.9;
    this.controls.maxDistance = 4.5;

    this.scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 1.55));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
    keyLight.position.set(2.5, 4, 2.5);
    keyLight.castShadow = true;
    this.scene.add(keyLight);

    const rim = new THREE.DirectionalLight(0x34d399, 0.8);
    rim.position.set(-2.5, 2, -2);
    this.scene.add(rim);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(3, 40),
      new THREE.MeshStandardMaterial({ color: 0x111824, roughness: 0.85 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    const grid = new THREE.GridHelper(5, 18, 0x1e3a34, 0x182230);
    grid.position.y = 0.002;
    this.scene.add(grid);

    const loader = new GLTFLoader();
    const gltf = await loader.loadAsync(`${OPENGYM3D_GLB_BASE}${encodeURIComponent(opengym3dId)}.glb`);
    this.modelRoot = gltf.scene;
    this.modelRoot.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    this.scene.add(this.modelRoot);

    this.mixer = new THREE.AnimationMixer(this.modelRoot);
    if (gltf.animations && gltf.animations.length > 0) {
      this.mixer.clipAction(gltf.animations[0]).play();
    }

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        if (!this.container || !this.renderer || !this.camera) return;
        const w = Math.max(this.container.clientWidth || 320, 260);
        this.renderer.setSize(w, height);
        this.camera.aspect = w / height;
        this.camera.updateProjectionMatrix();
      });
      this.resizeObserver.observe(container);
    }

    this.clock.start();
    const loop = () => {
      this.rafId = requestAnimationFrame(loop);
      const dt = Math.min(this.clock.getDelta(), 0.05);
      if (this.controls) this.controls.update();
      if (this.mixer && this.playing) this.mixer.update(dt * this.speed);
      if (this.renderer && this.scene && this.camera) {
        this.renderer.render(this.scene, this.camera);
      }
    };
    this.rafId = requestAnimationFrame(loop);
  }

  togglePlay() {
    this.playing = !this.playing;
    return this.playing;
  }

  toggleSlow() {
    this.speed = this.speed === 1.0 ? 0.5 : 1.0;
    return this.speed;
  }

  resetCamera() {
    if (!this.camera || !this.controls) return;
    this.controls.target.set(0, 0.9, 0);
    this.camera.position.set(1.75, 1.45, 2.25);
    this.controls.update();
  }

  dispose() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    if (this.controls) {
      this.controls.dispose();
      this.controls = null;
    }
    if (this.renderer) {
      this.renderer.dispose();
      if (this.renderer.domElement?.parentNode) {
        this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
      }
      this.renderer = null;
    }
    this.scene = null;
    this.camera = null;
    this.mixer = null;
    this.modelRoot = null;
    this.container = null;
  }
}

export const mocap3DViewer = new Mocap3DViewerEngine();
