import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { initMediaStore } from './aura/mediaStore.ts';
import { compactSavedProjects, STUDIO_PROJECTS_KEY } from './aura/storage.ts';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { CATALOG_KEY, compactCatalog } from './game/gameRegistry.ts';
import './index.css';

async function start() {
  // Saved songs must be loaded before the app reads its saves.
  await initMediaStore([STUDIO_PROJECTS_KEY, CATALOG_KEY]);
  for (const compact of [compactCatalog, compactSavedProjects]) {
    try {
      compact();
    } catch {
      // Storage still full; the next successful save will free it.
    }
  }
  createRoot(document.getElementById('root')!).render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>,
  );
}

void start();
