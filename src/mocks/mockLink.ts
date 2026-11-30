import { ApolloLink, Observable } from '@apollo/client';
import type { Operation } from '@apollo/client';
import type { AuthPayload } from '../types';
import { generateUuidV4 } from '../utils/formatters';
import { getMockDb, saveMockDb } from './seedData';

type ErrorCode = 'BAD_REQUEST' | 'UNAUTHENTICATED' | 'FORBIDDEN' | 'NOT_FOUND' | 'SERVICE_UNAVAILABLE' | 'TIMEOUT' | 'INTERNAL_SERVER_ERROR';

const adminMutations = new Set(['createCity', 'updateCity', 'deleteCity', 'createRuta', 'deleteRuta', 'createBus', 'changeBusStatus', 'createDriver', 'createTravel', 'updateTravel']);

function errorPayload(code: ErrorCode, message: string, correlationId: string) {
  return { errors: [{ message, extensions: { code, correlationId } }] };
}

function formatMockCurrency(amount: number, currency: string): string {
  return `$${new Intl.NumberFormat('es-CL', { maximumFractionDigits: 0 }).format(amount)} ${currency}`;
}

function isAdmin(operation: Operation): boolean {
  const authorization = operation.getContext().headers?.Authorization as string | undefined;
  return Boolean(authorization?.includes('mock-admin'));
}

function makeAuthPayload(email: string, password: string): AuthPayload {
  const db = getMockDb();
  const user = db.users.find((item) => item.email === email);
  if (!user || db.credentials[email] !== password) throw new Error('Credenciales inválidas');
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
    const name = operation.operationName;
    const delay = name === 'OptimizeRoute' ? 1200 : 300 + Math.floor(Math.random() * 301);

    window.setTimeout(() => {
      try {
        const db = getMockDb();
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
            observer.next(errorPayload('UNAUTHENTICATED', 'Credenciales inválidas', correlationId));
          }
        } else if (name === 'Register') {
          const input = variables.input as { email: string; nombre: string; password: string };
          if (db.users.some((user) => user.email === input.email)) {
            observer.next(errorPayload('BAD_REQUEST', 'El email ya está registrado', correlationId));
          } else if (input.password.length < 6) {
            observer.next(errorPayload('BAD_REQUEST', 'La contraseña debe tener al menos 6 caracteres.', correlationId));
          } else {
            const role = db.users[1].roles[0];
            const user = { id: `user-${Date.now()}`, email: input.email, nombre: input.nombre, activo: true, roles: [role], createdAt: new Date().toISOString() };
            db.users.push(user);
            db.credentials[input.email] = input.password;
            saveMockDb(db);
            observer.next({ data: { register: { accessToken: `mock-user-${user.id}`, refreshToken: `refresh-${user.id}`, expiresAt: new Date(Date.now() + 3600000).toISOString(), user } } });
          }
        } else if (name === 'Me') {
          const authorization = operation.getContext().headers?.Authorization as string | undefined;
          const user = db.users.find((item) => authorization?.includes(item.id));
          if (!authorization || !user) {
            observer.next(errorPayload('UNAUTHENTICATED', 'La sesión expiró. Inicia sesión nuevamente.', correlationId));
          } else {
            observer.next({ data: { me: user } });
          }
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
          const pais = variables.pais as string | undefined;
          const cities = pais ? db.cities.filter((city) => city.pais === pais) : db.cities;
          observer.next({ data: { cities } });
        } else if (name === 'City') {
          const id = variables.id as string;
          const city = db.cities.find((item) => item.id === id);
          observer.next(city ? { data: { city } } : errorPayload('NOT_FOUND', 'La ciudad no fue encontrada.', correlationId));
        } else if (name === 'CreateCity') {
          const input = variables.input as { nombre: string; pais: string; region: string };
          if (db.cities.some((city) => city.nombre.toLowerCase() === input.nombre.toLowerCase() && city.pais === input.pais)) {
            observer.next(errorPayload('BAD_REQUEST', 'La ciudad ya existe en el país indicado.', correlationId));
          } else {
            const numericIds = db.cities.map((city) => Number(city.id)).filter(Number.isInteger);
            const city = { id: String(Math.max(0, ...numericIds) + 1), nombre: input.nombre.trim(), pais: input.pais.trim(), region: input.region.trim() };
            db.cities.push(city);
            saveMockDb(db);
            observer.next({ data: { createCity: city } });
          }
        } else if (name === 'UpdateCity') {
          const id = variables.id as string;
          const input = variables.input as { nombre: string; pais: string; region: string };
          const index = db.cities.findIndex((city) => city.id === id);
          if (index === -1) {
            observer.next(errorPayload('NOT_FOUND', 'La ciudad no fue encontrada.', correlationId));
          } else if (db.cities.some((city) => city.id !== id && city.nombre.toLowerCase() === input.nombre.toLowerCase() && city.pais === input.pais)) {
            observer.next(errorPayload('BAD_REQUEST', 'Ya existe una ciudad con esos datos.', correlationId));
          } else {
            db.cities[index] = { ...db.cities[index], nombre: input.nombre.trim(), pais: input.pais.trim(), region: input.region.trim() };
            db.rutas = db.rutas.map((ruta) => ({
              ...ruta,
              inicio: ruta.inicio.id === id ? db.cities[index] : ruta.inicio,
              destino: ruta.destino.id === id ? db.cities[index] : ruta.destino,
            }));
            saveMockDb(db);
            observer.next({ data: { updateCity: db.cities[index] } });
          }
        } else if (name === 'DeleteCity') {
          const id = variables.id as string;
          const referenced = db.rutas.some((ruta) => ruta.inicio.id === id || ruta.destino.id === id)
            || db.travels.some((travel) => travel.ruta.inicio.id === id || travel.ruta.destino.id === id);
          if (referenced) {
            observer.next(errorPayload('BAD_REQUEST', 'No se puede eliminar la ciudad porque está referenciada por rutas o viajes activos.', correlationId));
          } else if (!db.cities.some((city) => city.id === id)) {
            observer.next(errorPayload('NOT_FOUND', 'La ciudad no fue encontrada.', correlationId));
          } else {
            db.cities = db.cities.filter((city) => city.id !== id);
            saveMockDb(db);
            observer.next({ data: { deleteCity: true } });
          }
        } else if (name === 'Rutas') {
          const inicioId = variables.inicioId as string | undefined;
          const destinoId = variables.destinoId as string | undefined;
          let rutas = [...db.rutas];
          if (inicioId) rutas = rutas.filter((ruta) => ruta.inicio.id === inicioId);
          if (destinoId) rutas = rutas.filter((ruta) => ruta.destino.id === destinoId);
          observer.next({ data: { rutas } });
        } else if (name === 'Ruta') {
          const id = variables.id as string;
          const ruta = db.rutas.find((item) => item.id === id);
          observer.next(ruta ? { data: { ruta } } : errorPayload('NOT_FOUND', 'La ruta no fue encontrada.', correlationId));
        } else if (name === 'CreateRuta') {
          const input = variables.input as { inicioId: string; destinoId: string };
          const inicio = db.cities.find((city) => city.id === input.inicioId);
          const destino = db.cities.find((city) => city.id === input.destinoId);
          if (input.inicioId === input.destinoId) {
            observer.next(errorPayload('BAD_REQUEST', 'La ciudad de origen debe ser diferente de la ciudad de destino.', correlationId));
          } else if (!inicio || !destino) {
            observer.next(errorPayload('NOT_FOUND', 'Una de las ciudades seleccionadas no fue encontrada.', correlationId));
          } else if (db.rutas.some((ruta) => ruta.inicio.id === input.inicioId && ruta.destino.id === input.destinoId)) {
            observer.next(errorPayload('BAD_REQUEST', 'La ruta ya existe.', correlationId));
          } else {
            const ruta = {
              id: `00000000-0000-4000-8000-${String(Date.now()).slice(-12)}`,
              inicio,
              destino,
            };
            db.rutas.push(ruta);
            saveMockDb(db);
            observer.next({ data: { createRuta: ruta } });
          }
        } else if (name === 'DeleteRuta') {
          const id = variables.id as string;
          if (db.travels.some((travel) => travel.ruta.id === id)) {
            observer.next(errorPayload('BAD_REQUEST', 'No se puede eliminar la ruta porque tiene viajes asociados.', correlationId));
          } else if (!db.rutas.some((ruta) => ruta.id === id)) {
            observer.next(errorPayload('NOT_FOUND', 'La ruta no fue encontrada.', correlationId));
          } else {
            db.rutas = db.rutas.filter((ruta) => ruta.id !== id);
            saveMockDb(db);
            observer.next({ data: { deleteRuta: true } });
          }
        } else if (name === 'Buses') {
          const estado = variables.estado as string | undefined;
          const buses = estado && estado !== 'TODOS' ? db.buses.filter((bus) => bus.estado === estado) : db.buses;
          observer.next({ data: { buses } });
        } else if (name === 'Bus') {
          const id = variables.id as string;
          const bus = db.buses.find((item) => item.id === id);
          observer.next(bus ? { data: { bus } } : errorPayload('NOT_FOUND', 'El bus no fue encontrado.', correlationId));
        } else if (name === 'CreateBus') {
          const input = variables.input as { patente: string; empresa: string; driverId: string };
          const patente = input.patente.trim().toUpperCase();
          if (db.buses.some((bus) => bus.patente.toUpperCase() === patente)) {
            observer.next(errorPayload('BAD_REQUEST', 'Ya existe un bus con esa patente.', correlationId));
          } else {
            const driver = db.drivers.find((item) => item.id === input.driverId);
            if (!driver) {
              observer.next(errorPayload('NOT_FOUND', 'El conductor seleccionado no fue encontrado.', correlationId));
            } else if (!driver.activo) {
              observer.next(errorPayload('BAD_REQUEST', 'El conductor seleccionado no está activo.', correlationId));
            } else {
              const now = new Date().toISOString();
              const bus = { id: `20000000-0000-4000-8000-${String(Date.now()).slice(-12)}`, patente, empresa: input.empresa.trim(), estado: 'ACTIVO' as const, driver, updatedAt: now };
              db.buses.push(bus);
              saveMockDb(db);
              observer.next({ data: { createBus: bus } });
            }
          }
        } else if (name === 'ChangeBusStatus') {
          const id = variables.id as string;
          const estado = variables.estado as 'ACTIVO' | 'EN_MANTENCION' | 'INACTIVO';
          const bus = db.buses.find((item) => item.id === id);
          if (!bus) {
            observer.next(errorPayload('NOT_FOUND', 'El bus no fue encontrado.', correlationId));
          } else {
            bus.estado = estado;
            bus.updatedAt = new Date().toISOString();
            if (estado === 'EN_MANTENCION' || estado === 'INACTIVO') {
              db.travels = db.travels.map((travel) =>
                travel.bus.id === id ? { ...travel, activo: false, updatedAt: new Date().toISOString() } : travel,
              );
            }
            saveMockDb(db);
            observer.next({ data: { changeBusStatus: bus } });
          }
        } else if (name === 'Drivers') {
          observer.next({ data: { drivers: db.drivers } });
        } else if (name === 'CreateDriver') {
          const input = variables.input as { nombre: string; telefono: string; rut: string };
          const normalizedRut = input.rut.trim().replace(/\./g, '').toUpperCase();
          const rutFormat = /^(\d{7,8})-[\dK]$/;
          if (!rutFormat.test(normalizedRut) && !/^(\d{1,2}\.\d{3}\.\d{3}-[\dK])$/.test(input.rut.trim().toUpperCase())) {
            observer.next(errorPayload('BAD_REQUEST', 'El RUT debe tener formato chileno válido, por ejemplo 12.345.678-9.', correlationId));
          } else if (db.drivers.some((driver) => driver.rut.replace(/\./g, '').toUpperCase() === normalizedRut)) {
            observer.next(errorPayload('BAD_REQUEST', 'Ya existe un conductor con ese RUT.', correlationId));
          } else {
            const driver = { id: `driver-${Date.now()}`, nombre: input.nombre.trim(), telefono: input.telefono.trim(), rut: input.rut.trim(), activo: true };
            db.drivers.push(driver);
            saveMockDb(db);
            observer.next({ data: { createDriver: driver } });
          }
        } else if (name === 'Travels') {
          const filter = (variables.filter as { inicioId?: string; destinoId?: string; diaOperacion?: number; soloActivos?: boolean }) ?? {};
          let travels = [...db.travels];
          if (filter.inicioId) travels = travels.filter((travel) => travel.ruta.inicio.id === filter.inicioId);
          if (filter.destinoId) travels = travels.filter((travel) => travel.ruta.destino.id === filter.destinoId);
          if (filter.diaOperacion) travels = travels.filter((travel) => travel.diasOperacion.includes(filter.diaOperacion!));
          if (filter.soloActivos !== false) travels = travels.filter((travel) => travel.activo);
          observer.next({ data: { travels } });
        } else if (name === 'Travel') {
          const id = variables.id as string;
          const travel = db.travels.find((item) => item.id === id);
          observer.next(travel ? { data: { travel } } : errorPayload('NOT_FOUND', 'El viaje no fue encontrado.', correlationId));
        } else if (name === 'CreateTravel') {
          const input = variables.input as { rutaId: string; busId: string; costo: number; divisa: string; duracionMinutos: number; horaSalida: string; diasOperacion: number[] };
          const ruta = db.rutas.find((item) => item.id === input.rutaId);
          const bus = db.buses.find((item) => item.id === input.busId);
          if (!bus || bus.estado !== 'ACTIVO') {
            observer.next(errorPayload('BAD_REQUEST', 'El bus no está activo', correlationId));
          } else if (!ruta) {
            observer.next(errorPayload('NOT_FOUND', 'La ruta seleccionada no fue encontrada.', correlationId));
          } else if (!Number.isInteger(input.costo) || input.costo < 0 || !Number.isInteger(input.duracionMinutos) || input.duracionMinutos < 1 || !input.diasOperacion?.length) {
            observer.next(errorPayload('BAD_REQUEST', 'Los datos del viaje no son válidos.', correlationId));
          } else {
            const now = new Date().toISOString();
            const travel = {
              id: `30000000-0000-4000-8000-${String(Date.now()).slice(-12)}`,
              costo: input.costo,
              divisa: input.divisa,
              duracionMinutos: input.duracionMinutos,
              horaSalida: input.horaSalida,
              diasOperacion: [...new Set(input.diasOperacion)].sort((a, b) => a - b),
              activo: true,
              createdAt: now,
              updatedAt: now,
              ruta,
              bus,
            };
            db.travels.push(travel);
            saveMockDb(db);
            observer.next({ data: { createTravel: travel } });
          }
        } else if (name === 'UpdateTravel') {
          const id = variables.id as string;
          const input = variables.input as { costo?: number; divisa?: string; duracionMinutos?: number; horaSalida?: string; diasOperacion?: number[]; activo?: boolean };
          const travel = db.travels.find((item) => item.id === id);
          if (!travel) {
            observer.next(errorPayload('NOT_FOUND', 'El viaje no fue encontrado.', correlationId));
          } else {
            const currentBus = db.buses.find((item) => item.id === travel.bus.id);
            if (input.activo === true && (!currentBus || currentBus.estado !== 'ACTIVO')) {
              observer.next(errorPayload('BAD_REQUEST', 'El bus no está activo', correlationId));
            } else if (input.diasOperacion && input.diasOperacion.length === 0) {
              observer.next(errorPayload('BAD_REQUEST', 'Debes seleccionar al menos un día de operación.', correlationId));
            } else {
              Object.assign(travel, input, {
                diasOperacion: input.diasOperacion ? [...new Set(input.diasOperacion)].sort((a, b) => a - b) : travel.diasOperacion,
                updatedAt: new Date().toISOString(),
              });
              saveMockDb(db);
              observer.next({ data: { updateTravel: travel } });
            }
          }
        } else if (name === 'OptimizeRoute') {
          const input = variables.input as { inicioId: string; destinoId: string; criterio?: 'CHEAPEST' | 'FASTEST' | 'BALANCED' };
          const candidates = db.travels.filter((travel) =>
            travel.activo
            && travel.ruta.inicio.id === input.inicioId
            && travel.ruta.destino.id === input.destinoId,
          );
          if (candidates.length === 0) {
            observer.next(errorPayload('NOT_FOUND', 'No hay viajes activos disponibles entre las ciudades seleccionadas', correlationId));
          } else {
            const currencies = new Set(candidates.map((travel) => travel.divisa));
            if (currencies.size > 1) {
              observer.next(errorPayload('BAD_REQUEST', 'Los viajes deben tener la misma divisa', correlationId));
            } else {
              const criterio = input.criterio ?? 'BALANCED';
              const sorted = [...candidates].sort((a, b) => {
                if (criterio === 'CHEAPEST') return a.costo - b.costo;
                if (criterio === 'FASTEST') return a.duracionMinutos - b.duracionMinutos;
                const maxCost = Math.max(...candidates.map((item) => item.costo));
                const maxDuration = Math.max(...candidates.map((item) => item.duracionMinutos));
                const scoreA = (a.costo / (maxCost || 1)) + (a.duracionMinutos / (maxDuration || 1));
                const scoreB = (b.costo / (maxCost || 1)) + (b.duracionMinutos / (maxDuration || 1));
                return scoreA - scoreB;
              });
              const recommended = sorted[0];
              const alternativas = sorted.slice(1, 4);
              const origin = recommended.ruta.inicio.nombre;
              const destination = recommended.ruta.destino.nombre;
              const criterioText = criterio === 'CHEAPEST'
                ? 'precio más bajo'
                : criterio === 'FASTEST'
                  ? 'menor tiempo de traslado'
                  : 'equilibrio entre precio y duración';
              const alternativesText = alternativas.length
                ? ` También evalué ${alternativas.length} alternativa${alternativas.length === 1 ? '' : 's'} disponibles.`
                : ' No encontré otras alternativas activas para esta ruta.';
              const justificacion = `La opción recomendada para viajar de ${origin} a ${destination} prioriza el ${criterioText}. Sale a las ${recommended.horaSalida.slice(0, 5)}, dura ${recommended.duracionMinutos} minutos y cuesta ${formatMockCurrency(recommended.costo, recommended.divisa)} en el bus ${recommended.bus.patente} de ${recommended.bus.empresa}.${alternativesText}`;
              observer.next({ data: { optimizeRoute: { recommended, justificacion, alternativas } } });
            }
          }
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
