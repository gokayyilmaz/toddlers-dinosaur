import { useCallback, useEffect, useState } from 'react';
import { audioManager } from './audio/audioManager';
import { JungleBackdrop } from './components/JungleBackdrop';
import type { FactKey } from './data/content';
import { DinoDetailPage } from './pages/DinoDetailPage';
import { GalleryPage } from './pages/GalleryPage';
import { HomePage } from './pages/HomePage';
import { MemoryGame } from './pages/MemoryGame';
import { WhatEatGame } from './pages/WhatEatGame';
import { WhichOneGame } from './pages/WhichOneGame';
import { parseHashRoute, type AppRoute } from './router';

export function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseHashRoute(window.location.hash),
  );
  const [isAudioUnlocked, setIsAudioUnlocked] = useState(false);
  const [listenedFacts, setListenedFacts] = useState<
    Record<string, FactKey[]>
  >({});

  useEffect(() => {
    const onHashChange = () => {
      audioManager.stop();
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      audioManager.stop();
    };
  }, []);

  const handleMarkListened = useCallback((dinoId: string, factKey: FactKey) => {
    setListenedFacts((prev) => {
      const existing = prev[dinoId] ?? [];
      if (existing.includes(factKey)) return prev;
      return {
        ...prev,
        [dinoId]: [...existing, factKey],
      };
    });
  }, []);

  const renderScreen = () => {
    if (route.name === 'gallery') {
      return <GalleryPage />;
    }
    if (route.name === 'detail') {
      return (
        <DinoDetailPage
          dinoId={route.dinoId}
          listenedKeys={listenedFacts[route.dinoId] ?? []}
          onMarkListened={handleMarkListened}
        />
      );
    }
    if (route.name === 'whichOne') {
      return <WhichOneGame />;
    }
    if (route.name === 'whatEat') {
      return <WhatEatGame />;
    }
    if (route.name === 'memory') {
      return <MemoryGame />;
    }
    return (
      <HomePage
        isAudioUnlocked={isAudioUnlocked}
        onUnlock={() => setIsAudioUnlocked(true)}
      />
    );
  };

  return (
    <div className="app-shell">
      <JungleBackdrop />
      <main className="app-content" data-route={route.name}>
        {renderScreen()}
      </main>
    </div>
  );
}

export default App;
