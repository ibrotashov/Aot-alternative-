// В настройках камеры/управления в main.js:
let camDistance = 5.8;
const minCamDistance = 3.2;
const maxCamDistance = 9.2;

function updateCameraFraming() {
  camera.position.set(0, 1.48, camDistance);
  camera.lookAt(0, 1.22, 0);
}
updateCameraFraming();

renderer.domElement.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    camDistance = THREE.MathUtils.clamp(camDistance + e.deltaY * 0.004, minCamDistance, maxCamDistance);
    updateCameraFraming();
  },
  { passive: false }
);
