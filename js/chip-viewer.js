import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';
import { MTLLoader } from 'https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/loaders/MTLLoader.js';
import { OBJLoader } from 'https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/loaders/OBJLoader.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/controls/OrbitControls.js';

const container = document.querySelector('#chip-viewer');
const loadingMessage = container.querySelector('.chip-loading');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
camera.up.set(0, 0, 1);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 8.25;
container.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffefaa, 0x25200b, 2.1));
const keyLight = new THREE.DirectionalLight(0xffe887, 3.2);
keyLight.position.set(-2, 4, 3);
scene.add(keyLight);
const fillLight = new THREE.DirectionalLight(0xffffff, 1.4);
fillLight.position.set(3, -2, 1);
scene.add(fillLight);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.enablePan = false;
controls.minDistance = 2;
controls.maxDistance = 9;

function resizeViewer() {
  const width = container.clientWidth;
  const height = container.clientHeight;
  if (!width || !height) return;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
}

new ResizeObserver(resizeViewer).observe(container);
resizeViewer();

const modelPath = new URL('../img/chip/model/', import.meta.url).href;
const materialLoader = new MTLLoader();
materialLoader.setPath(modelPath);
const materialsPromise = new Promise((resolve, reject) => {
  materialLoader.load('chip.mtl', (materials) => {
    materials.preload();
    resolve(materials);
  }, undefined, reject);
});
const modelPromise = fetch(new URL('chip.obj', modelPath)).then((response) => {
  if (!response.ok) throw new Error(`No se pudo descargar el modelo (${response.status}).`);
  return response.text();
});

Promise.all([materialsPromise, modelPromise]).then(([materials, source]) => {
  const objectLoader = new OBJLoader();
  objectLoader.setMaterials(materials);
  const model = objectLoader.parse(source);
  const bounds = new THREE.Box3().setFromObject(model);
  const center = bounds.getCenter(new THREE.Vector3());
  const size = bounds.getSize(new THREE.Vector3());
  const largestSide = Math.max(size.x, size.y, size.z);
  model.position.sub(center);
  model.scale.setScalar(2.15 / largestSide);
  model.traverse((part) => {
    if (part.isMesh) {
      part.material.side = THREE.DoubleSide;
      part.material.needsUpdate = true;
    }
  });
  scene.add(model);
  camera.position.set(0, 4.8, 0.2);
  camera.lookAt(0, 0, 0);
  controls.target.set(0, 0, 0);
  controls.update();
  loadingMessage.remove();
}).catch(showLoadError);

function showLoadError(error) {
  console.error('No se pudo cargar el modelo 3D del Káan.', error);
  loadingMessage.textContent = 'No se pudo cargar el modelo 3D.';
}

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();
