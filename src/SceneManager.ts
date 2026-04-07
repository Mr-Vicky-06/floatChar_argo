import * as THREE from 'three';
import ThreeGlobe from 'three-globe';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';

// Sample Hub Locations (Latitude, Longitude)
const HUBS = [
  { lat: 40.7128, lng: -74.0060, name: "New York" },
  { lat: 35.6895, lng: 139.6917, name: "Tokyo" },
  { lat: 51.5074, lng: -0.1278, name: "London" },
  { lat: -33.8688, lng: 151.2093, name: "Sydney" },
  { lat: 19.0760, lng: 72.8777, name: "Mumbai" }
];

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
    this.camera.position.set(0, 0, 300); // Globe is at 0,0,0, camera pulls back
    this.scene.add(this.camera);

    // 3. Renderer setup
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x0a0e17, 1);
    container.appendChild(this.renderer.domElement);

    // 4. Initialize ThreeGlobe
    this.globe = this.createGlobe();
    this.globe.showGlobe(false); // Hide the default sphere
    this.globe.showAtmosphere(false); // Hide default atmosphere for better visibility of custom model
    
    // Add Globe to Scene
    this.scene.add(this.globe);

    // 5. Load Custom GLB Model
    this.loadCustomModel();

    // 6. Lighting (Critical for the Globe's 3D feel)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    this.scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
    directionalLight.position.set(200, 100, 200);
    this.scene.add(directionalLight);

    const backLight = new THREE.DirectionalLight(0xaa3bff, 0.8);
    backLight.position.set(-200, -100, -200);
    this.scene.add(backLight);

    // 7. Handle Resize
    window.addEventListener('resize', this.onWindowResize.bind(this));
    
    // Start Loop
    this.animate();
  }

  private loadCustomModel() {
    const loader = new GLTFLoader();
    loader.load(
      '/earth_globe_-_atlas.glb',
      (gltf) => {
        this.customModel = gltf.scene;
        
        // Auto-scale to match ThreeGlobe radius (100)
        const box = new THREE.Box3().setFromObject(this.customModel);
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = 200 / maxDim; // Radius 100 = Diameter 200
        this.customModel.scale.set(scale, scale, scale);
        
        // Center the model
        this.customModel.position.set(0, 0, 0);
        
        this.scene.add(this.customModel);
      },
      undefined,
      (error) => {
        console.error('Error loading custom earth model:', error);
      }
    );
  }

  private createGlobe(): ThreeGlobe {
    const globe = new ThreeGlobe()
      // We don't need textures for the invisible globe
      .globeMaterial(new THREE.MeshPhongMaterial({
        transparent: true,
        opacity: 0
      }));

    // Generate static markers representing Data Hubs
    const N = 20;
    const gData = [...Array(N).keys()].map(() => ({
      lat: (Math.random() - 0.5) * 180,
      lng: (Math.random() - 0.5) * 360,
      size: Math.random() * 0.3,
      color: ['#00d2ff', '#aa3bff', '#3a7bd5'][Math.round(Math.random() * 2)]
    }));

    // Mix in our main hubs!
    HUBS.forEach(hub => {
      gData.push({
        lat: hub.lat,
        lng: hub.lng,
        size: 0.5,
        color: "#ffffff"
      });
    });

    // We can use rings to make them pulse!
    globe
      .ringsData(gData)
      .ringColor('color')
      .ringMaxRadius('size')
      .ringPropagationSpeed(1.5)
      .ringRepeatPeriod(700);

    return globe;
  }

  // Animates an arc from one random hub to another!
  public triggerArcInteraction() {
    // Pick two random points from our generated data
    const startObj = HUBS[Math.floor(Math.random() * HUBS.length)];
    const endObj = HUBS[Math.floor(Math.random() * HUBS.length)];

    const arcData = [{
      startLat: startObj.lat,
      startLng: startObj.lng,
      endLat: endObj.lat,
      endLng: endObj.lng,
      color: ['#10b981', '#00d2ff'] // Green to Cyan beam
    }];

    // Attach arc data dynamically
    this.globe
      .arcsData(arcData)
      .arcColor('color')
      .arcDashLength(0.4)
      .arcDashGap(4)
      .arcDashInitialGap(() => Math.random() * 5)
      .arcDashAnimateTime(1000); // 1 second fast beam shot

    // Spin slightly faster reacting to the message
    this.rotationDelta = 0.01;
    
    // Clear arcs after 2 seconds so it doesn't get messy
    setTimeout(() => {
      this.globe.arcsData([]);
    }, 2000);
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
