import { useEffect, useState } from 'react';
import { parseHashRoute, type AppRoute } from './router';

export function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseHashRoute(window.location.hash),
  );

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return (
    <div className="app-shell">
      <main className="app-content" data-route={route.name}>
        <h1 style={{ margin: 'auto', fontSize: '2rem' }}>Dino Dostlar</h1>
      </main>
    </div>
  );
}

export default App;
