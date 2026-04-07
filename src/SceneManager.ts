import * as THREE from 'three';
import ThreeGlobe from 'three-globe';
// @ts-ignore
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { ARGO_FLOATS } from './argoData';
import type { ArgoFloat } from './argoData';

export class SceneManager {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private globe: ThreeGlobe;
  private customModel: THREE.Group | null = null;
  private globeWrapper: THREE.Group; // Wrapper to handle centering and scaling
  
  // Interactions
  private baseRotationSpeed: number = 0.001;
  private rotationDelta: number = 0;

  constructor(container: HTMLElement) {
    // 1. Scene setup
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x0a0e17, 0.002);
    
    // 2. Camera setup
    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 2000);
    this.camera.position.set(0, 0, 250); 
    this.camera.lookAt(0, 0, 0); // Explicitly look at origin
    this.scene.add(this.camera);

    // 3. Renderer setup
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x0a0e17, 1);
    container.appendChild(this.renderer.domElement);

    // 4. Initialize Wrapper
    this.globeWrapper = new THREE.Group();
    this.globeWrapper.position.set(0, 0, 0);
    this.scene.add(this.globeWrapper);

    // 5. Initialize ThreeGlobe
    this.globe = this.createGlobe();
    this.globe.showGlobe(false); 
    this.globe.showAtmosphere(false);
    
    this.globeWrapper.add(this.globe);

    // 6. Load Custom GLB Model
    this.loadCustomModel();

    // 7. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8); // Boosted for visibility
    this.scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 2.0);
    directionalLight.position.set(200, 100, 200);
    this.scene.add(directionalLight);

    const backLight = new THREE.DirectionalLight(0x4444ff, 1.2);
    backLight.position.set(-200, -100, -200);
    this.scene.add(backLight);

    // 8. Handle Resize
    window.addEventListener('resize', this.onWindowResize.bind(this));
    
    this.animate();
  }

  private loadCustomModel() {
    const loader = new GLTFLoader();
    loader.load(
      '/earth_globe_-_atlas.glb',
      (gltf) => {
        this.customModel = gltf.scene;
        
        // --- PRECISION CALIBRATION ---
        const box = new THREE.Box3().setFromObject(this.customModel);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        
        // Offset the model inside the wrapper to align its center with pivot (0,0,0)
        this.customModel.position.x = -center.x;
        this.customModel.position.y = -center.y;
        this.customModel.position.z = -center.z;
        
        // Scale the WRAPPER instead of the model directly
        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = 200 / maxDim; // 100 radius = 200 diameter
        this.globeWrapper.scale.set(scale, scale, scale);
        
        // Add to the wrapper
        this.globeWrapper.add(this.customModel);
        console.log("Globe perfectly calibrated and centered in wrapper.");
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
    
    if (this.rotationDelta > 0) {
      this.rotationDelta *= 0.95;
    }
    
    const totalRotation = this.baseRotationSpeed + this.rotationDelta;
    
    // Rotate the entire wrapper (Globe + Custom Model)
    this.globeWrapper.rotation.y += totalRotation;
    
    this.renderer.render(this.scene, this.camera);
  }
}
