/**
 * GODZILLA — Nissan GT-R Experience
 * 
 * FINAL v8.0:
 * - Support for multiple car models (R35 & R34)
 * - Car selection button
 * - Smooth animated zoom for GT-R Badge view
 * 
 * @version 8.0
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ============================================================
// CONFIGURATION - MULTIPLE CARS
// ============================================================
const CARS = [
  {
    id: 'r35',
    name: 'Nissan GT-R R35',
    subtitle: '2017 NISMO',
    modelPath: '/models/2017_nissan_gt-r_r35.glb',
    color: '#ff6b00', // Orange
    specs: {
      engine: 'VR38DETT',
      power: '600 HP',
      zero60: '2.7s',
      torque: '481 lb-ft',
      topSpeed: '196 mph',
      trans: '6-SPD DCT'
    }
  },
  {
    id: 'r34',
    name: 'Skyline GT-R R34',
    subtitle: '2002 V-Spec II',
    modelPath: '/models/2002_nissan_skyline_gtr_r34_fast_and_furious.glb',
    color: '#00a8ff', // Blue (Fast & Furious style)
    specs: {
      engine: 'RB26DETT',
      power: '280 HP',
      zero60: '4.8s',
      torque: '293 lb-ft',
      topSpeed: '165 mph',
      trans: '6-SPD MT'
    }
  }
];

// Camera views (same for all cars)
const VIEWS = {
  exterior: {
    name: 'Exterior',
    icon: '🚗',
    position: new THREE.Vector3(8, 4, 8),
    target: new THREE.Vector3(0, 1, 0),
    fov: 45,
    controlsEnabled: true,
    minDistance: 6,
    maxDistance: 30
  },
  gtr_badge: {
    name: 'Front View',
    icon: '👁️',
    position: new THREE.Vector3(0, 1.3, 8),
    target: new THREE.Vector3(0, 1.0, 3.5),
    fov: 35,
    controlsEnabled: false,
    animated: true
  },
  rear: {
    name: 'Rear View',
    icon: '🔙',
    position: new THREE.Vector3(0, 1.8, -8),
    target: new THREE.Vector3(0, 1.2, -3.5),
    fov: 40,
    controlsEnabled: true,
    minDistance: 3,
    maxDistance: 15
  }
};

const VIEW_ORDER = ['exterior', 'gtr_badge', 'rear'];

// Car color palette
const COLOR_PALETTE = [
  { name: 'Original', hex: null }, // Keep original model color
  { name: 'Red', hex: '#cc0000' },
  { name: 'Blue', hex: '#0066cc' },
  { name: 'Green', hex: '#00aa44' },
  { name: 'Yellow', hex: '#ffcc00' },
  { name: 'Purple', hex: '#8833aa' },
  { name: 'White', hex: '#ffffff' },
  { name: 'Black', hex: '#111111' },
  { name: 'Silver', hex: '#aaaaaa' },
  { name: 'Orange', hex: '#ff6600' }
];

// ============================================================
// GLOBAL STATE
// ============================================================
let scene, camera, renderer, controls;
let carModel = null;
let currentViewIndex = 0;
let currentView = 'exterior';
let currentCarIndex = 0;
let currentColorIndex = 0;
let originalMaterials = new Map(); // Store original materials
let experienceStarted = false;

// Car lights
let headlights = [];
let taillights = [];
let lightsOn = true;
let isAnimating = false;
let animationStart = null;
let animationDuration = 1500; // 1.5 seconds
let startPosition = new THREE.Vector3();
let endPosition = new THREE.Vector3();
let startTarget = new THREE.Vector3();
let endTarget = new THREE.Vector3();
let startFov = 45;
let endFov = 45;

// DOM Elements
const canvas = document.getElementById('canvas-container');
const loadingScreen = document.getElementById('loading-screen');
const loadingFill = document.getElementById('loading-fill');
const loadingStatus = document.getElementById('loading-status');
const enterBtn = document.getElementById('enter-btn');
const appUI = document.getElementById('app-ui');

// ============================================================
// THREE.JS SETUP
// ============================================================
function initThreeJS() {
  scene = new THREE.Scene();
  
  // Dark premium background
  scene.background = new THREE.Color(0x050508);
  
  camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.01,
    1000
  );
  camera.position.set(8, 3, 8);
  
  renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  
  canvas.appendChild(renderer.domElement);
  
  // OrbitControls
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.minDistance = 5;
  controls.maxDistance = 25;
  controls.target.set(0, 1, 0);
  controls.enablePan = false;
  controls.maxPolarAngle = Math.PI / 2;
  
  controls.mouseButtons = {
    LEFT: THREE.MOUSE.ROTATE,
    MIDDLE: THREE.MOUSE.DOLLY,
    RIGHT: THREE.MOUSE.ROTATE
  };
  
  setupLighting();
  createGradientBackground();
  
  window.addEventListener('resize', onWindowResize);
}

function createGradientBackground() {
  // Create a gradient sphere for background
  const geometry = new THREE.SphereGeometry(500, 32, 32);
  const material = new THREE.ShaderMaterial({
    uniforms: {
      topColor: { value: new THREE.Color(0x0f0f1a) },
      bottomColor: { value: new THREE.Color(0x1a1a2e) }
    },
    vertexShader: `
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 bottomColor;
      varying vec3 vWorldPosition;
      void main() {
        float h = normalize(vWorldPosition).y;
        gl_FragColor = vec4(mix(bottomColor, topColor, max(h, 0.0)), 1.0);
      }
    `,
    side: THREE.BackSide
  });
  
  const sky = new THREE.Mesh(geometry, material);
  scene.add(sky);
}

function setupLighting() {
  // Ambient - softer for dramatic effect
  const ambient = new THREE.AmbientLight(0xffffff, 0.8);
  scene.add(ambient);
  
  // Main sun light
  const sun = new THREE.DirectionalLight(0xffffff, 1.2);
  sun.position.set(10, 20, 10);
  scene.add(sun);
  
  // Fill light - cool tone
  const fill = new THREE.DirectionalLight(0x88aacc, 0.6);
  fill.position.set(-10, 10, -10);
  scene.add(fill);
  
  // Rim light - for dramatic edge lighting
  const rim = new THREE.DirectionalLight(0x00d4ff, 0.4);
  rim.position.set(0, 5, -15);
  scene.add(rim);
}

// Find and light up headlights/taillights using emissive materials
function setupCarLights() {
  if (!carModel) return;
  
  carModel.traverse((child) => {
    if (child.isMesh && child.material) {
      const name = child.name.toLowerCase();
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      
      materials.forEach(mat => {
        // Check for Light keyword (works for R35: "2017LightA_Material")
        if (name.includes('light')) {
          if (lightsOn) {
            mat.emissive = new THREE.Color(0xffffee);
            mat.emissiveIntensity = 1.5;
          } else {
            mat.emissiveIntensity = 0;
          }
        }
        
        // Taillights - red glass materials
        if (name.includes('red_glass') || name.includes('redglass')) {
          if (lightsOn) {
            mat.emissive = new THREE.Color(0xff0000);
            mat.emissiveIntensity = 2;
          } else {
            mat.emissiveIntensity = 0;
          }
        }
        
        // Turn signals - orange glass
        if (name.includes('orange_glass') || name.includes('orangeglass')) {
          if (lightsOn) {
            mat.emissive = new THREE.Color(0xff6600);
            mat.emissiveIntensity = 1;
          } else {
            mat.emissiveIntensity = 0;
          }
        }
      });
    }
  });
  
  console.log('[GODZILLA] Lights:', lightsOn ? 'ON' : 'OFF');
}

function toggleLights() {
  lightsOn = !lightsOn;
  setupCarLights();
  updateLightsUI();
}

function updateLightsUI() {
  const lightsBtn = document.getElementById('lights-toggle-btn');
  if (lightsBtn) {
    const emoji = lightsBtn.querySelector('.icon-emoji');
    if (emoji) emoji.textContent = lightsOn ? '💡' : '🌙';
    lightsBtn.classList.toggle('lights-off', !lightsOn);
  }
}

// Cursor glass follower
let cursorGlass = null;

function createCursorGlass() {
  cursorGlass = document.createElement('div');
  cursorGlass.className = 'cursor-glass';
  document.body.appendChild(cursorGlass);
}

function updateCursorGlass(e) {
  if (!cursorGlass) return;
  cursorGlass.style.left = e.clientX + 'px';
  cursorGlass.style.top = e.clientY + 'px';
}

function showCursorGlass() {
  if (cursorGlass) cursorGlass.classList.add('active');
}

function hideCursorGlass() {
  if (cursorGlass) cursorGlass.classList.remove('active');
}

// ============================================================
// LOADING
// ============================================================
async function preload() {
  initThreeJS();
  
  if (enterBtn) {
    enterBtn.style.display = 'block';
    enterBtn.addEventListener('click', startLoading);
  }
  
  const loadingBar = document.querySelector('.loading-bar');
  if (loadingBar) loadingBar.style.display = 'none';
  if (loadingStatus) loadingStatus.style.display = 'none';
}

async function startLoading() {
  if (enterBtn) enterBtn.style.display = 'none';
  
  const loadingBar = document.querySelector('.loading-bar');
  if (loadingBar) loadingBar.style.display = 'block';
  if (loadingStatus) loadingStatus.style.display = 'block';
  
  updateProgress(0, 'Loading GT-R model...');
  
  await loadCarModel();
  updateProgress(100, 'Ready!');
  
  setTimeout(startExperience, 500);
}

function updateProgress(percent, text) {
  if (loadingFill) loadingFill.style.width = `${percent}%`;
  if (loadingStatus) loadingStatus.textContent = `${text} ${percent}%`;
}

// ============================================================
// MODEL
// ============================================================
async function loadCarModel() {
  const loader = new GLTFLoader();
  const car = CARS[currentCarIndex];
  
  return new Promise((resolve) => {
    loader.load(
      car.modelPath,
      (gltf) => {
        carModel = gltf.scene;
        
        const box = new THREE.Box3().setFromObject(carModel);
        const size = box.getSize(new THREE.Vector3());
        
        // Scale car to fit scene
        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = 8 / maxDim;
        carModel.scale.setScalar(scale);
        
        // Recalculate after scaling
        box.setFromObject(carModel);
        const newCenter = box.getCenter(new THREE.Vector3());
        const newMin = box.min;
        
        // Center and ground the car
        carModel.position.x = -newCenter.x;
        carModel.position.z = -newCenter.z;
        carModel.position.y = -newMin.y;
        
        scene.add(carModel);
        storeOriginalMaterials();
        setupCarLights();
        console.log(`[GODZILLA] ${car.name} loaded`);
        resolve(true);
      },
      (progress) => {
        if (progress.total > 0) {
          const pct = Math.round((progress.loaded / progress.total) * 95);
          updateProgress(pct, `Loading ${car.name}...`);
        }
      },
      () => resolve(false)
    );
  });
}

// Switch to another car model
async function switchCar() {
  if (!experienceStarted) return;
  
  // Remove current model
  if (carModel) {
    scene.remove(carModel);
    carModel = null;
  }
  
  // Switch to next car
  currentCarIndex = (currentCarIndex + 1) % CARS.length;
  const car = CARS[currentCarIndex];
  
  // Show loading indicator
  updateCarUI();
  
  // Load new model
  await loadCarModel();
  
  // Reset to exterior view
  currentViewIndex = 0;
  currentView = 'exterior';
  setView('exterior');
  updateViewButton();
}

// Update UI to reflect current car
function updateCarUI() {
  const car = CARS[currentCarIndex];
  
  // Update header
  const modelSpan = document.querySelector('.car-name .model');
  const yearSpan = document.querySelector('.car-name .year');
  if (modelSpan) modelSpan.textContent = car.name.toUpperCase();
  if (yearSpan) yearSpan.textContent = car.subtitle;
  
  // Update info panel
  const panelLabel = document.querySelector('.panel-header .label');
  if (panelLabel) panelLabel.textContent = car.name.toUpperCase();
  
  // Update specs (Thai format)
  const specs = car.specs;
  const specValues = document.querySelectorAll('.spec-value');
  if (specValues.length >= 6) {
    specValues[0].textContent = specs.engine;
    specValues[1].textContent = specs.power;
    specValues[2].textContent = specs.zero60.replace('s', ' วินาที');
    specValues[3].textContent = specs.torque.replace('lb-ft', 'นิวตัน-เมตร');
    specValues[4].textContent = specs.topSpeed.replace('mph', 'กม./ชม.');
    specValues[5].textContent = specs.trans.replace('SPD', ' สปีด');
  }
  
  // Update car selector tooltip
  const nextCar = CARS[(currentCarIndex + 1) % CARS.length];
  const carBtnName = document.querySelector('.car-btn-name');
  if (carBtnName) carBtnName.textContent = nextCar.name;
}

// Store original materials for color restoration
function storeOriginalMaterials() {
  originalMaterials.clear();
  if (!carModel) return;
  
  carModel.traverse((child) => {
    if (child.isMesh && child.material) {
      // Clone materials to store original colors
      if (Array.isArray(child.material)) {
        originalMaterials.set(child.uuid, child.material.map(m => m.clone()));
      } else {
        originalMaterials.set(child.uuid, child.material.clone());
      }
    }
  });
}

// Change car body color
function changeCarColor(colorIndex) {
  if (!carModel) return;
  
  currentColorIndex = colorIndex;
  const colorData = COLOR_PALETTE[colorIndex];
  
  carModel.traverse((child) => {
    if (child.isMesh && child.material) {
      const originalMat = originalMaterials.get(child.uuid);
      
      if (colorData.hex === null) {
        // Restore original color
        if (originalMat) {
          if (Array.isArray(child.material)) {
            child.material = originalMat.map(m => m.clone());
          } else {
            child.material = originalMat.clone();
          }
        }
      } else {
        // Apply new color to body parts (usually the main colored parts)
        const materials = Array.isArray(child.material) ? child.material : [child.material];
        const originals = Array.isArray(originalMat) ? originalMat : [originalMat];
        
        materials.forEach((mat, i) => {
          if (mat.color && originals[i]) {
            const origColor = originals[i].color;
            // Check if this looks like a body panel (not chrome, glass, or black trim)
            const isBodyPanel = origColor.r > 0.1 || origColor.g > 0.1 || origColor.b > 0.1;
            const isNotChrome = !(origColor.r > 0.7 && origColor.g > 0.7 && origColor.b > 0.7 && mat.metalness > 0.8);
            const isNotGlass = mat.opacity > 0.9;
            
            if (isBodyPanel && isNotChrome && isNotGlass) {
              mat.color.set(colorData.hex);
            }
          }
        });
      }
    }
  });
  
  updateColorUI();
  console.log(`[GODZILLA] Color: ${colorData.name}`);
}

// Cycle to next color
function cycleColor() {
  const nextIndex = (currentColorIndex + 1) % COLOR_PALETTE.length;
  changeCarColor(nextIndex);
}

// Update color UI
function updateColorUI() {
  const colorBtn = document.getElementById('color-select-btn');
  if (colorBtn) {
    const colorData = COLOR_PALETTE[currentColorIndex];
    const colorSwatch = colorBtn.querySelector('.color-swatch');
    const colorName = colorBtn.querySelector('.color-name');
    
    if (colorSwatch) {
      if (colorData.hex) {
        colorSwatch.style.background = colorData.hex;
      } else {
        colorSwatch.style.background = 'linear-gradient(45deg, #ff0, #0ff, #f0f)';
      }
    }
    if (colorName) colorName.textContent = colorData.name;
  }
}

// ============================================================
// START EXPERIENCE
// ============================================================
function startExperience() {
  experienceStarted = true;
  
  loadingScreen.classList.add('hidden');
  appUI.classList.remove('hidden');
  appUI.classList.add('visible');
  
  // Create cursor glass effect
  createCursorGlass();
  console.log('[GODZILLA] Cursor glass created:', cursorGlass);
  
  // Mouse events for cursor glass - attach to renderer canvas
  if (renderer && renderer.domElement) {
    renderer.domElement.addEventListener('mousemove', updateCursorGlass);
    renderer.domElement.addEventListener('mousedown', (e) => {
      showCursorGlass();
      console.log('[GODZILLA] Cursor glass shown');
    });
    renderer.domElement.addEventListener('mouseup', hideCursorGlass);
    renderer.domElement.addEventListener('mouseleave', hideCursorGlass);
  }
  
  // Log mesh names to find lights
  if (carModel) {
    console.log('[GODZILLA] Mesh names in car model:');
    carModel.traverse((child) => {
      if (child.isMesh) {
        console.log(' - ' + child.name);
      }
    });
  }
  
  setupEventListeners();
  setView('exterior', false);
  animate();
  
  console.log('[GODZILLA] Started');
}

// ============================================================
// SMOOTH CAMERA ANIMATION
// ============================================================
function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function animateCamera(timestamp) {
  if (!animationStart) animationStart = timestamp;
  
  const elapsed = timestamp - animationStart;
  const progress = Math.min(elapsed / animationDuration, 1);
  const eased = easeInOutCubic(progress);
  
  // Interpolate position
  camera.position.lerpVectors(startPosition, endPosition, eased);
  
  // Interpolate target
  const currentTarget = new THREE.Vector3();
  currentTarget.lerpVectors(startTarget, endTarget, eased);
  controls.target.copy(currentTarget);
  
  // Interpolate FOV
  camera.fov = startFov + (endFov - startFov) * eased;
  camera.updateProjectionMatrix();
  
  camera.lookAt(currentTarget);
  
  if (progress >= 1) {
    isAnimating = false;
    animationStart = null;
  }
}

// ============================================================
// CAMERA VIEWS
// ============================================================
function setView(viewId, animated = true) {
  const view = VIEWS[viewId];
  if (!view) return;
  
  currentView = viewId;
  
  if (animated && view.animated) {
    // Start smooth animation
    isAnimating = true;
    animationStart = null;
    
    startPosition.copy(camera.position);
    endPosition.copy(view.position);
    startTarget.copy(controls.target);
    endTarget.copy(view.target);
    startFov = camera.fov;
    endFov = view.fov;
  } else {
    // Instant transition
    camera.position.copy(view.position);
    camera.fov = view.fov;
    camera.updateProjectionMatrix();
    controls.target.copy(view.target);
    camera.lookAt(view.target);
  }
  
  // Configure controls based on view
  controls.enabled = view.controlsEnabled;
  
  if (view.controlsEnabled) {
    controls.minDistance = view.minDistance || 1;
    controls.maxDistance = view.maxDistance || 25;
    
    // For rear view, allow full rotation
    if (viewId === 'rear') {
      controls.minPolarAngle = 0;
      controls.maxPolarAngle = Math.PI;
      controls.enablePan = false;
    } else {
      controls.minPolarAngle = 0;
      controls.maxPolarAngle = Math.PI / 2;
    }
  }
  
  controls.update();
  
  updateViewUI(viewId);
  console.log(`[GODZILLA] View: ${viewId}`);
}

function cycleView() {
  currentViewIndex = (currentViewIndex + 1) % VIEW_ORDER.length;
  const viewId = VIEW_ORDER[currentViewIndex];
  setView(viewId, true);
}

function updateViewButton() {
  const view = VIEWS[currentView];
  const viewIcon = document.getElementById('view-icon');
  const viewName = document.getElementById('view-name');
  if (viewIcon) viewIcon.textContent = view.icon;
  if (viewName) viewName.textContent = view.name;
}

function updateViewUI(viewId) {
  const view = VIEWS[viewId];
  
  const viewIcon = document.getElementById('view-icon');
  const viewName = document.getElementById('view-name');
  const currentViewText = document.getElementById('current-view-text');
  
  if (viewIcon) viewIcon.textContent = view.icon;
  if (viewName) viewName.textContent = view.name;
  if (currentViewText) currentViewText.textContent = view.name.toUpperCase();
}

// ============================================================
// EVENTS
// ============================================================
function setupEventListeners() {
  const viewBtn = document.getElementById('view-mode-btn');
  if (viewBtn) {
    viewBtn.addEventListener('click', cycleView);
  }
  
  const carBtn = document.getElementById('car-select-btn');
  if (carBtn) {
    carBtn.addEventListener('click', switchCar);
  }
  
  const colorBtn = document.getElementById('color-select-btn');
  if (colorBtn) {
    colorBtn.addEventListener('click', cycleColor);
  }
  
  const lightsBtn = document.getElementById('lights-toggle-btn');
  if (lightsBtn) {
    lightsBtn.addEventListener('click', toggleLights);
  }
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

// ============================================================
// ANIMATION LOOP
// ============================================================
function animate(timestamp) {
  requestAnimationFrame(animate);
  
  // Handle smooth camera animation
  if (isAnimating) {
    animateCamera(timestamp);
  }
  
  // Update controls if enabled
  if (controls.enabled && !isAnimating) {
    controls.update();
  }
  
  renderer.render(scene, camera);
}

// ============================================================
// INIT
// ============================================================
preload();
