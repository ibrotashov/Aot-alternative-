export const MAX_DEATHS = 10;

export function createInitialState() {
  return {
    deaths: 0,
    maxDeaths: MAX_DEATHS,
    noopStreak: 0,
    sceneId: 'wall_maria_breach',
    flags: {},
    characters: {},
    outfit: 'default',
    cameraMode: 'third', // 'first' | 'third'
    mode: 'menu', // 'menu' | 'game'
    status: 'active', // 'active' | 'defeat' | 'victory'
  };
}

export const gameState = createInitialState();

export function isDeathLimitExceeded(state = gameState) {
  return state.deaths > state.maxDeaths;
}

export function registerDeaths(count, state = gameState) {
  const delta = Math.max(0, Number(count) || 0);
  state.deaths += delta;
  if (isDeathLimitExceeded(state)) {
    state.status = 'defeat';
  }
  return {
    deaths: state.deaths,
    exceeded: isDeathLimitExceeded(state),
    status: state.status,
  };
}

export function resetRunState(state = gameState, keepMeta = true) {
  const fresh = createInitialState();
  const outfit = keepMeta ? state.outfit : fresh.outfit;
  const cameraMode = keepMeta ? state.cameraMode : fresh.cameraMode;

  Object.keys(state).forEach((key) => delete state[key]);
  Object.assign(state, fresh, { outfit, cameraMode, mode: 'menu' });
  return state;
}

export function setOutfit(outfitId, state = gameState) {
  state.outfit = outfitId;
}

export function setGameMode(mode, state = gameState) {
  state.mode = mode === 'game' ? 'game' : 'menu';
  return state.mode;
}

export function toggleCameraMode(state = gameState) {
  state.cameraMode = state.cameraMode === 'third' ? 'first' : 'third';
  return state.cameraMode;
}
