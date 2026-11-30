import { resetMockDb } from '../mocks/seedData';
import { apolloClient } from '../apollo/client';
import { getRuntimeEnv } from '../config/env';

export function MockModeBanner() {
  if (!getRuntimeEnv().useMocks) return null;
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
