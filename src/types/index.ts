export type BusStatus = 'ACTIVO' | 'EN_MANTENCION' | 'INACTIVO';
export type OptimizationCriteria = 'CHEAPEST' | 'FASTEST' | 'BALANCED';
export type RoleName = 'ADMIN' | 'USER';

export interface Role {
  id: string;
  nombre: RoleName | string;
  descripcion: string | null;
}

export interface User {
  id: string;
  email: string;
  nombre: string;
  activo: boolean;
  roles: Role[];
  createdAt: string;
}

export interface AuthPayload {
  accessToken: string;
  refreshToken: string | null;
  expiresAt: string;
  user: User;
}

export interface City {
  id: string;
  nombre: string;
  pais: string;
  region: string;
}

export interface Ruta {
  id: string;
  inicio: City;
  destino: City;
}

export interface Driver {
  id: string;
  nombre: string;
  telefono: string;
  rut: string;
  activo: boolean;
}

export interface Bus {
  id: string;
  patente: string;
  empresa: string;
  estado: BusStatus;
  driver: Driver;
  updatedAt: string;
}

export interface Travel {
  id: string;
  costo: number;
  divisa: string;
  duracionMinutos: number;
  horaSalida: string;
  diasOperacion: number[];
  activo: boolean;
  createdAt: string;
  updatedAt: string;
  ruta: Ruta;
  bus: Bus;
}

export interface OptimizationResult {
  recommended: Travel;
  justificacion: string;
  alternativas: Travel[];
}

export interface LoginInput { email: string; password: string }
export interface RegisterInput { email: string; nombre: string; password: string }
export interface CityInput { nombre: string; pais: string; region: string }
export interface RutaInput { inicioId: string; destinoId: string }
export interface DriverInput { nombre: string; telefono: string; rut: string }
export interface BusInput { patente: string; empresa: string; driverId: string }
export interface CreateBusInput { patente: string; empresa: string; driverId: string }
export interface TravelFilter { inicioId?: string; destinoId?: string; diaOperacion?: number; soloActivos?: boolean }
export interface CreateTravelInput { rutaId: string; busId: string; costo: number; divisa: string; duracionMinutos: number; horaSalida: string; diasOperacion: number[] }
export interface UpdateTravelInput { costo?: number; divisa?: string; duracionMinutos?: number; horaSalida?: string; diasOperacion?: number[]; activo?: boolean }
export interface OptimizeRouteInput { inicioId: string; destinoId: string; criterio: OptimizationCriteria }
