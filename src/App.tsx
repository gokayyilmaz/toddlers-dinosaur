import { useCallback, useEffect, useState } from 'react';
import { audioManager } from './audio/audioManager';
import { JungleBackdrop } from './components/JungleBackdrop';
import type { FactKey } from './data/content';
import { HomePage } from './pages/HomePage';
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

  // Keep handleMarkListened ready for M4 DetailPage
  void handleMarkListened;
  void listenedFacts;

  return (
    <div className="app-shell">
      <JungleBackdrop />
      <main className="app-content" data-route={route.name}>
        <HomePage
          isAudioUnlocked={isAudioUnlocked}
          onUnlock={() => setIsAudioUnlocked(true)}
        />
      </main>
    </div>
  );
}

export default App;
