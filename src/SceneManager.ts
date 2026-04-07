import * as THREE from 'three';
import ThreeGlobe from 'three-globe';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { ARGO_FLOATS } from './argoData';
import type { ArgoFloat } from './argoData';

export class SceneManager {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private globe: ThreeGlobe;
  private customModel: THREE.Group | null = null;
  
  // Interactions
  private baseRotationSpeed: number = 0.001;
  private rotationDelta: number = 0;

  constructor(container: HTMLElement) {
    // 1. Scene setup
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x0a0e17, 0.002);
    
    // 2. Camera setup
    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 2000);
    this.camera.position.set(0, 0, 250); // Slightly closer for a better view
    this.scene.add(this.camera);

    // 3. Renderer setup
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x0a0e17, 1);
    container.appendChild(this.renderer.domElement);

    // 4. Initialize ThreeGlobe
    this.globe = this.createGlobe();
    this.globe.showGlobe(false); // Hide default sphere
    this.globe.showAtmosphere(false);
    
    this.scene.add(this.globe);

    // 5. Load Custom GLB Model
    this.loadCustomModel();

    // 6. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.8);
    directionalLight.position.set(200, 100, 200);
    this.scene.add(directionalLight);

    const backLight = new THREE.DirectionalLight(0x4444ff, 1.0);
    backLight.position.set(-200, -100, -200);
    this.scene.add(backLight);

    // 7. Handle Resize
    window.addEventListener('resize', this.onWindowResize.bind(this));
    
    this.animate();
  }

  private loadCustomModel() {
    const loader = new GLTFLoader();
    loader.load(
      '/earth_globe_-_atlas.glb',
      (gltf) => {
        this.customModel = gltf.scene;
        
        // --- PRECISION CALIBRATION & CENTERING ---
        const box = new THREE.Box3().setFromObject(this.customModel);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        
        // Subtract center to pivot around (0,0,0)
        this.customModel.position.sub(center);
        
        // Auto-scale to match ThreeGlobe data layer radius (100)
        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = 200 / maxDim; // 100 radius = 200 diameter
        this.customModel.scale.set(scale, scale, scale);
        
        // Add to scene at true world center
        this.scene.add(this.customModel);
        console.log("Globe calibrated and centered at origin.");
      },
      undefined,
      (error) => {
        console.error('Error loading custom earth model:', error);
      }
    );
  }

  private createGlobe(): ThreeGlobe {
    const globe = new ThreeGlobe()
      .globeMaterial(new THREE.MeshPhongMaterial({
        transparent: true,
        opacity: 0
      }));

    // Map ARGO_FLOATS specifically
    const gData = ARGO_FLOATS.map(f => ({
      lat: f.lat,
      lng: f.lng,
      size: 0.6,
      color: "#00d2ff"
    }));

    globe
      .ringsData(gData)
      .ringColor('color')
      .ringMaxRadius('size')
      .ringPropagationSpeed(1.2)
      .ringRepeatPeriod(1000);

    return globe;
  }

  // Animates an arc targeted at a specific float
  public triggerArcInteraction(floatId?: string): ArgoFloat | null {
    let target = ARGO_FLOATS[Math.floor(Math.random() * ARGO_FLOATS.length)];
    if (floatId) {
      const found = ARGO_FLOATS.find(f => f.id === floatId);
      if (found) target = found;
    }

    const start = ARGO_FLOATS[Math.floor(Math.random() * ARGO_FLOATS.length)];

    const arcData = [{
      startLat: start.lat,
      startLng: start.lng,
      endLat: target.lat,
      endLng: target.lng,
      color: ['#00d2ff', '#10b981']
    }];

    this.globe
      .arcsData(arcData)
      .arcColor('color')
      .arcDashLength(0.5)
      .arcDashAnimateTime(800);

    this.rotationDelta = 0.015;
    
    setTimeout(() => {
      this.globe.arcsData([]);
    }, 1500);

    return target;
  }

  private onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  private animate() {
    requestAnimationFrame(this.animate.bind(this));
    
    // Handle dynamic rotation speed
    if (this.rotationDelta > 0) {
      this.rotationDelta *= 0.95; // Decay
    }
    
    const totalRotation = this.baseRotationSpeed + this.rotationDelta;
    
    // Rotate Globe (for data layers)
    (this.globe as any).rotation.y += totalRotation;
    
    // Rotate Custom Model (if loaded)
    if (this.customModel) {
      this.customModel.rotation.y += totalRotation;
    }
    
    this.renderer.render(this.scene, this.camera);
  }
}
