export type AppRoute =
  | { name: 'home' }
  | { name: 'gallery' }
  | { name: 'detail'; dinoId: string }
  | { name: 'whichOne' }
  | { name: 'whatEat' }
  | { name: 'memory' };

export function parseHashRoute(hash: string): AppRoute {
  const clean = hash.replace(/^#/, '') || '/';
  if (clean === '/') {
    return { name: 'home' };
  }
  if (clean === '/galeri') {
    return { name: 'gallery' };
  }
  if (clean === '/oyun/hangisi') {
    return { name: 'whichOne' };
  }
  if (clean === '/oyun/ne-yer') {
    return { name: 'whatEat' };
  }
  if (clean === '/oyun/hafiza') {
    return { name: 'memory' };
  }
  if (clean.startsWith('/dino/')) {
    const dinoId = decodeURIComponent(clean.slice('/dino/'.length));
    if (dinoId) {
      return { name: 'detail', dinoId };
    }
  }
  return { name: 'home' };
}

export function navigateTo(hashPath: string): void {
  const normalized = hashPath.startsWith('#') ? hashPath : `#${hashPath}`;
  if (window.location.hash !== normalized) {
    window.location.hash = normalized;
  }
}
