import type { Bus, City, Driver, Role, Ruta, Travel, User } from '../types';

export const MOCK_DB_KEY = 'pathfinder_mock_db';

export interface MockDatabase {
  users: User[];
  credentials: Record<string, string>;
  cities: City[];
  rutas: Ruta[];
  drivers: Driver[];
  buses: Bus[];
  travels: Travel[];
}

export function createSeedData(): MockDatabase {
  const now = '2026-11-29T12:00:00.000Z';
  const roles: Role[] = [
    { id: 'role-admin', nombre: 'ADMIN', descripcion: 'Administrador del sistema' },
    { id: 'role-user', nombre: 'USER', descripcion: 'Usuario operativo' },
  ];
  const users: User[] = [
    { id: 'user-admin', email: 'admin@pathfinder.cl', nombre: 'Ana Administradora', activo: true, roles: [roles[0]], createdAt: now },
    { id: 'user-standard', email: 'user@pathfinder.cl', nombre: 'Lucas Usuario', activo: true, roles: [roles[1]], createdAt: now },
  ];
  const cities: City[] = [
    { id: '1', nombre: 'Coquimbo', pais: 'Chile', region: 'Coquimbo' },
    { id: '2', nombre: 'La Serena', pais: 'Chile', region: 'Coquimbo' },
    { id: '3', nombre: 'Valparaíso', pais: 'Chile', region: 'Valparaíso' },
    { id: '4', nombre: 'Santiago', pais: 'Chile', region: 'Metropolitana' },
  ];
  const rutas: Ruta[] = [
    { id: '10000000-0000-4000-8000-000000000001', inicio: cities[0], destino: cities[1] },
    { id: '10000000-0000-4000-8000-000000000002', inicio: cities[1], destino: cities[2] },
    { id: '10000000-0000-4000-8000-000000000003', inicio: cities[2], destino: cities[3] },
  ];
  const drivers: Driver[] = [
    { id: 'driver-1', nombre: 'Pedro Rojas', telefono: '+56 9 6123 4567', rut: '12.345.678-5', activo: true },
    { id: 'driver-2', nombre: 'María González', telefono: '+56 9 6234 5678', rut: '14.234.567-8', activo: true },
  ];
  const buses: Bus[] = [
    { id: '20000000-0000-4000-8000-000000000001', patente: 'ABCD-12', empresa: 'Turismo Norte', estado: 'ACTIVO', driver: drivers[0], updatedAt: now },
    { id: '20000000-0000-4000-8000-000000000002', patente: 'EFGH-34', empresa: 'Cordillera Bus', estado: 'ACTIVO', driver: drivers[1], updatedAt: now },
  ];
  const travels: Travel[] = [
    { id: '30000000-0000-4000-8000-000000000001', costo: 12000, divisa: 'CLP', duracionMinutos: 30, horaSalida: '08:30', diasOperacion: [1, 2, 3, 4, 5], activo: true, createdAt: now, updatedAt: now, ruta: rutas[0], bus: buses[0] },
    { id: '30000000-0000-4000-8000-000000000002', costo: 18500, divisa: 'CLP', duracionMinutos: 390, horaSalida: '22:15', diasOperacion: [1, 3, 5, 7], activo: true, createdAt: now, updatedAt: now, ruta: rutas[1], bus: buses[1] },
  ];
  const credentials = {
    'admin@pathfinder.cl': 'admin123',
    'user@pathfinder.cl': 'user123',
  };
  return { users, credentials, cities, rutas, drivers, buses, travels };
}

export function getMockDb(): MockDatabase {
  const stored = localStorage.getItem(MOCK_DB_KEY);
  if (stored) {
    const db = JSON.parse(stored) as MockDatabase;
    if (!db.credentials) {
      db.credentials = {
        'admin@pathfinder.cl': 'admin123',
        'user@pathfinder.cl': 'user123',
      };
      saveMockDb(db);
    }
    db.buses = db.buses.map((bus) => ({
      ...bus,
      driver: db.drivers.find((item) => item.id === bus.driver?.id) ?? db.drivers[0],
    }));
    return db;
  }
  const seed = createSeedData();
  localStorage.setItem(MOCK_DB_KEY, JSON.stringify(seed));
  return seed;
}

export function saveMockDb(db: MockDatabase): void {
  localStorage.setItem(MOCK_DB_KEY, JSON.stringify(db));
}

export function resetMockDb(): MockDatabase {
  const seed = createSeedData();
  localStorage.setItem(MOCK_DB_KEY, JSON.stringify(seed));
  return seed;
}
