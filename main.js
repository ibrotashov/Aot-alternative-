import * as THREE from 'three';
import { ABILITIES } from './abilities.js';
import { createSaikiModel, OUTFITS } from './saiki.js';
import { gameState, isDeathLimitExceeded, setGameMode, setOutfit } from './state.js';

const container = document.getElementById('app');
const hud = document.getElementById('hud');
const menuOverlay = document.getElementById('menu-overlay');
const skinList = document.getElementById('skin-list');
const startBtn = document.getElementById('start-btn');
const gameBanner = document.getElementById('game-ready-banner');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x141923);

const camera = new THREE.PerspectiveCamera(
  52,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(0, 1.55, 4.6);
camera.lookAt(0, 1.35, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
container.appendChild(renderer.domElement);

const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
keyLight.position.set(4, 8, 6);
scene.add(keyLight);
scene.add(new THREE.AmbientLight(0x9fb2cf, 0.85));

const saiki = createSaikiModel(gameState.outfit);
scene.add(saiki.group);

// Управление свайпом / мышью для осмотра модели
let isDragging = false;
let lastX = 0;
let autoRotatePauseUntil = 0;

renderer.domElement.addEventListener('pointerdown', (e) => {
  isDragging = true;
  lastX = e.clientX;
  autoRotatePauseUntil = performance.now() + 2500;
});

window.addEventListener('pointermove', (e) => {
  if (!isDragging) return;
  const dx = e.clientX - lastX;
  lastX = e.clientX;
  saiki.group.rotation.y += dx * 0.012;
  autoRotatePauseUntil = performance.now() + 2500;
});

window.addEventListener('pointerup', () => {
  isDragging = false;
});

function updateHud() {
  hud.textContent =
    `scene=${gameState.sceneId} | deaths=${gameState.deaths}/${gameState.maxDeaths} ` +
    `| abilities=${ABILITIES.length} | camera=${gameState.cameraMode} ` +
    `| mode=${gameState.mode} | outfit=${gameState.outfit}`;
}

function renderSkinButtons() {
  skinList.innerHTML = '';
  Object.values(OUTFITS).forEach((preset) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `skin-btn${gameState.outfit === preset.id ? ' active' : ''}`;
    btn.textContent = preset.label;
    btn.addEventListener('click', () => {
      setOutfit(preset.id, gameState);
      saiki.applyOutfit(preset.id);
      renderSkinButtons();
      updateHud();
    });
    skinList.appendChild(btn);
  });
}

startBtn.addEventListener('click', () => {
  setGameMode('game', gameState);
  menuOverlay.classList.add('hidden');
  gameBanner.classList.add('visible');
  updateHud();
});

renderSkinButtons();
updateHud();

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();
  const autoRotate = gameState.mode === 'menu' && performance.now() > autoRotatePauseUntil;

  saiki.updateIdle(elapsed, autoRotate);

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

animate();
