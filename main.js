import * as THREE from 'three';
import { ABILITIES } from './abilities.js';
import { gameState, isDeathLimitExceeded } from './state.js';

const container = document.getElementById('app');
const hud = document.getElementById('hud');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x141923);

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(0, 2.2, 6);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
container.appendChild(renderer.domElement);

const light = new THREE.DirectionalLight(0xffffff, 1.4);
light.position.set(4, 8, 6);
scene.add(light);
scene.add(new THREE.AmbientLight(0x8fa3bf, 0.7));

// Временный маркер сцены для проверки WebGL
const marker = new THREE.Mesh(
  new THREE.BoxGeometry(1.2, 1.2, 1.2),
  new THREE.MeshStandardMaterial({ color: 0xd96b9a })
);
scene.add(marker);

function updateHud() {
  hud.textContent =
    `Сцена: ${gameState.sceneId} | Смертей: ${gameState.deaths}/${gameState.maxDeaths} ` +
    `| Способностей: ${ABILITIES.length} | Камера: ${gameState.cameraMode}`;
}

function animate() {
  requestAnimationFrame(animate);
  marker.rotation.y += 0.01;
  marker.rotation.x += 0.005;

  if (isDeathLimitExceeded(gameState)) {
    gameState.status = 'defeat';
  }

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

updateHud();
animate();
