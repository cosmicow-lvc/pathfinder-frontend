export type BusStatus = 'ACTIVO' | 'EN_MANTENCION' | 'INACTIVO';
export type OptimizationCriteria = 'DISTANCE' | 'TIME' | 'COST';
export type RoleName = 'ADMIN' | 'USER';

export interface Role {
  id: string;
  nombre: RoleName | string;
  descripcion?: string;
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
  refreshToken: string;
  expiresAt: string;
  user: User;
}

export interface City {
  id: string;
  nombre: string;
  pais: string;
  region?: string;
  activo?: boolean;
}

export interface Ruta {
  id: string;
  inicio: City;
  destino: City;
  distanciaKm: number;
  duracionEstimadaMinutos: number;
  activa: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Driver {
  id: string;
  nombre: string;
  telefono: string;
  rut: string;
  licencia?: string;
  activo: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Bus {
  id: string;
  patente: string;
  empresa: string;
  capacidad: number;
  estado: BusStatus;
  activo: boolean;
  conductorId?: string;
  conductor?: Driver;
  driver?: Driver;
  createdAt?: string;
  updatedAt?: string;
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

export interface OptimizationStop {
  cityId: string;
  cityName: string;
  order: number;
  distanceKm: number;
}

export interface OptimizationResult {
  orderedStops: OptimizationStop[];
  totalDistanceKm: number;
  totalDurationMinutes: number;
  estimatedCost: number;
  criteria: OptimizationCriteria;
}

export interface LoginInput { email: string; password: string }
export interface RegisterInput { email: string; nombre: string; password: string }
export interface CityInput { nombre: string; pais: string; region: string }
export interface CreateCityInput { nombre: string; pais: string; region: string }
export interface UpdateCityInput { nombre: string; pais: string; region: string }
export interface CreateRutaInput { inicioId: string; destinoId: string; distanciaKm: number; duracionEstimadaMinutos: number; activa?: boolean }
export interface UpdateRutaInput { inicioId?: string; destinoId?: string; distanciaKm?: number; duracionEstimadaMinutos?: number; activa?: boolean }
export interface CreateBusInput { patente: string; empresa: string; capacidad: number; estado: BusStatus; activo?: boolean; conductorId?: string }
export interface UpdateBusInput { patente?: string; empresa?: string; capacidad?: number; estado?: BusStatus; activo?: boolean; conductorId?: string }
export interface DriverInput { nombre: string; telefono: string; rut: string }
export interface CreateDriverInput { nombre: string; telefono: string; rut: string }
export interface UpdateDriverInput { nombre?: string; telefono?: string; rut?: string; activo?: boolean }
export interface BusInput { patente: string; empresa: string; driverId: string }
export interface CreateBusInput { patente: string; empresa: string; driverId: string }
export interface TravelFilter { inicioId?: string; destinoId?: string; diaOperacion?: number; soloActivos?: boolean }
export interface CreateTravelInput { rutaId: string; busId: string; costo: number; divisa: string; duracionMinutos: number; horaSalida: string; diasOperacion: number[] }
export interface UpdateTravelInput { costo?: number; divisa?: string; duracionMinutos?: number; horaSalida?: string; diasOperacion?: number[]; activo?: boolean }
export interface OptimizeRouteInput { originCityId: string; destinationCityId: string; criteria: OptimizationCriteria }
