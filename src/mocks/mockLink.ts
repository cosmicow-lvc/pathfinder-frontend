import { ApolloLink, Observable } from '@apollo/client';
import type { Operation } from '@apollo/client';
import type { AuthPayload } from '../types';
import { generateUuidV4 } from '../utils/formatters';
import { getMockDb, saveMockDb } from './seedData';

type ErrorCode = 'BAD_REQUEST' | 'UNAUTHENTICATED' | 'FORBIDDEN' | 'NOT_FOUND' | 'SERVICE_UNAVAILABLE' | 'TIMEOUT' | 'INTERNAL_SERVER_ERROR';

const adminMutations = new Set(['createCity', 'updateCity', 'deleteCity', 'createRuta', 'updateRuta', 'deleteRuta', 'createBus', 'updateBus', 'changeBusStatus', 'deleteBus', 'createDriver', 'updateDriver', 'deleteDriver', 'createTravel', 'updateTravel', 'deleteTravel']);

function errorPayload(code: ErrorCode, message: string, correlationId: string) {
  return { errors: [{ message, extensions: { code, correlationId } }] };
}

function isAdmin(operation: Operation): boolean {
  const authorization = operation.getContext().headers?.Authorization as string | undefined;
  return Boolean(authorization?.includes('mock-admin'));
}

function makeAuthPayload(email: string, password: string): AuthPayload {
  const db = getMockDb();
  const user = db.users.find((item) => item.email === email);
  if (!user || password.length < 6) throw new Error('Credenciales inválidas');
  return {
    accessToken: `mock-${user.roles.some((role) => role.nombre.toUpperCase() === 'ADMIN') ? 'admin' : 'user'}-${user.id}`,
    refreshToken: `refresh-${user.id}`,
    expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    user,
  };
}

export const mockLink = new ApolloLink((operation) =>
  new Observable((observer) => {
    const correlationId = (operation.getContext().headers?.['x-correlation-id'] as string) ?? generateUuidV4();
    const delay = 300 + Math.floor(Math.random() * 301);

    window.setTimeout(() => {
      try {
        const db = getMockDb();
        const name = operation.operationName;
        const variables = operation.variables as Record<string, unknown>;

        if (adminMutations.has(name ?? '') && !isAdmin(operation)) {
          observer.next(errorPayload('FORBIDDEN', 'No tienes permisos de administrador para realizar esta acción.', correlationId));
          observer.complete();
          return;
        }

        if (name === 'Login') {
          const input = variables.input as { email?: string; password?: string } | undefined;
          if (!input?.email || !input.password) {
            observer.next(errorPayload('BAD_REQUEST', 'Debes indicar correo y contraseña.', correlationId));
            observer.complete();
            return;
          }
          const email = input.email!;
          const password = input.password!;
          try {
            observer.next({ data: { login: makeAuthPayload(email, password) } });
          } catch {
            observer.next(errorPayload('UNAUTHENTICATED', 'Correo o contraseña incorrectos.', correlationId));
          }
        } else if (name === 'Register') {
          const input = variables.input as { email: string; nombre: string; password: string };
          if (db.users.some((user) => user.email === input.email)) {
            observer.next(errorPayload('BAD_REQUEST', 'El correo ya se encuentra registrado.', correlationId));
          } else if (input.password.length < 6) {
            observer.next(errorPayload('BAD_REQUEST', 'La contraseña debe tener al menos 6 caracteres.', correlationId));
          } else {
            const role = db.users[1].roles[0];
            const user = { id: `user-${Date.now()}`, email: input.email, nombre: input.nombre, activo: true, roles: [role], createdAt: new Date().toISOString() };
            db.users.push(user);
            saveMockDb(db);
            observer.next({ data: { register: { accessToken: `mock-user-${user.id}`, refreshToken: `refresh-${user.id}`, expiresAt: new Date(Date.now() + 3600000).toISOString(), user } } });
          }
        } else if (name === 'Me') {
          const authorization = operation.getContext().headers?.Authorization as string | undefined;
          const user = db.users.find((item) => authorization?.includes(item.id)) ?? db.users[0];
          observer.next({ data: { me: user } });
        } else if (name === 'RefreshToken') {
          const refreshToken = variables.refreshToken as string;
          const user = db.users.find((item) => refreshToken === `refresh-${item.id}`);
          if (!user) {
            observer.next(errorPayload('UNAUTHENTICATED', 'La sesión expiró. Inicia sesión nuevamente.', correlationId));
          } else {
            const isAdminUser = user.roles.some((role) => role.nombre.toUpperCase() === 'ADMIN');
            observer.next({ data: { refreshToken: { accessToken: `mock-${isAdminUser ? 'admin' : 'user'}-${user.id}`, refreshToken, expiresAt: new Date(Date.now() + 3600000).toISOString(), user } } });
          }
        } else if (name === 'Logout') {
          observer.next({ data: { logout: true } });
        } else if (name === 'Cities') {
          observer.next({ data: { cities: db.cities } });
        } else if (name === 'Rutas') {
          observer.next({ data: { rutas: db.rutas } });
        } else if (name === 'Buses') {
          observer.next({ data: { buses: db.buses } });
        } else if (name === 'Drivers') {
          observer.next({ data: { drivers: db.drivers } });
        } else if (name === 'Travels') {
          const filter = (variables.filter as { inicioId?: string; destinoId?: string; diaOperacion?: number; soloActivos?: boolean }) ?? {};
          let travels = [...db.travels];
          if (filter.inicioId) travels = travels.filter((travel) => travel.ruta.inicio.id === filter.inicioId);
          if (filter.destinoId) travels = travels.filter((travel) => travel.ruta.destino.id === filter.destinoId);
          if (filter.diaOperacion) travels = travels.filter((travel) => travel.diasOperacion.includes(filter.diaOperacion!));
          if (filter.soloActivos !== false) travels = travels.filter((travel) => travel.activo);
          observer.next({ data: { travels } });
        } else if (name === 'OptimizeRoute') {
          const input = variables.input as { originCityId: string; destinationCityId: string; criteria: string };
          const origin = db.cities.find((city) => city.id === input.originCityId) ?? db.cities[0];
          const destination = db.cities.find((city) => city.id === input.destinationCityId) ?? db.cities[3];
          observer.next({ data: { optimizeRoute: { orderedStops: [{ cityId: origin.id, cityName: origin.nombre, order: 1, distanceKm: 0 }, { cityId: destination.id, cityName: destination.nombre, order: 2, distanceKm: 525 }], totalDistanceKm: 525, totalDurationMinutes: 420, estimatedCost: 15000, criteria: input.criteria } } });
        } else {
          observer.next(errorPayload('NOT_FOUND', `Operación mock "${name}" no encontrada.`, correlationId));
        }
        observer.complete();
      } catch {
        observer.next(errorPayload('INTERNAL_SERVER_ERROR', 'Ocurrió un error interno en los datos de prueba.', correlationId));
        observer.complete();
      }
    }, delay);
  }),
);
