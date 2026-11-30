import { resetMockDb } from '../mocks/seedData';
import { apolloClient } from '../apollo/client';

export function MockModeBanner() {
  if (import.meta.env.VITE_USE_MOCKS !== 'true') return null;
  const reset = async () => {
    resetMockDb();
    await apolloClient.clearStore();
    window.location.reload();
  };
  return (
    <aside className="mock-banner">
      <span>Modo mock activo</span>
      <button type="button" onClick={() => void reset()}>Restablecer datos</button>
    </aside>
  );
}
