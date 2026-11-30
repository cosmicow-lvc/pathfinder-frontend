import { useQuery } from '@apollo/client/react';
import { Link, useParams } from 'react-router-dom';
import type { ReactNode } from 'react';
import { BUS_QUERY } from '../graphql/buses';
import { CITY_QUERY, RUTA_QUERY } from '../graphql/rutas';
import { TRAVEL_QUERY } from '../graphql/travels';
import type { Bus, City, Ruta, Travel } from '../types';
import { formatCurrency, formatDuration, formatWeekDay } from '../utils/formatters';

interface DetailLayoutProps {
  loading: boolean;
  errorMessage?: string;
  title: string;
  backTo: string;
  backLabel: string;
  children: ReactNode;
}

function DetailLayout({ loading, errorMessage, title, backTo, backLabel, children }: DetailLayoutProps) {
  return (
    <section className="page">
      <header className="page-header detail-page-actions">
        <div><span className="eyebrow">Detalle</span><h1>{title}</h1></div>
        <Link className="button secondary" to={backTo}>{backLabel}</Link>
      </header>
      {loading ? (
        <div className="empty-card">Cargando detalle...</div>
      ) : errorMessage ? (
        <div className="empty-card"><h2>No fue posible cargar el detalle</h2><p>{errorMessage}</p></div>
      ) : (
        <div className="detail-card">{children}</div>
      )}
    </section>
  );
}

function getDetailError(error: Error | undefined, fallback: string): string | undefined {
  return error?.message ?? fallback;
}

export function CityDetailPage() {
  const { id } = useParams<{ id: string }>();
  const result = useQuery<{ city: City }>(CITY_QUERY, { variables: { id: id ?? '' }, skip: !id });
  const city = result.data?.city;

  return (
    <DetailLayout
      loading={result.loading}
      errorMessage={!city && !result.loading ? getDetailError(result.error, 'La ciudad no fue encontrada.') : undefined}
      title={city?.nombre ?? 'Ciudad'}
      backTo="/rutas-ciudades"
      backLabel="Volver a ciudades"
    >
      {city && (
        <div className="detail-grid">
          <div className="detail-field"><span>Nombre</span><strong>{city.nombre}</strong></div>
          <div className="detail-field"><span>País</span><strong>{city.pais}</strong></div>
          <div className="detail-field"><span>Región</span><strong>{city.region}</strong></div>
          <div className="detail-field"><span>ID</span><strong>{city.id}</strong></div>
        </div>
      )}
    </DetailLayout>
  );
}

export function RouteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const result = useQuery<{ ruta: Ruta }>(RUTA_QUERY, { variables: { id: id ?? '' }, skip: !id });
  const ruta = result.data?.ruta;

  return (
    <DetailLayout
      loading={result.loading}
      errorMessage={!ruta && !result.loading ? getDetailError(result.error, 'La ruta no fue encontrada.') : undefined}
      title={ruta ? `${ruta.inicio.nombre} → ${ruta.destino.nombre}` : 'Ruta'}
      backTo="/rutas-ciudades"
      backLabel="Volver a rutas"
    >
      {ruta && (
        <div className="detail-nested">
          <div className="detail-card"><div className="detail-field"><span>Origen</span><strong>{ruta.inicio.nombre}</strong><small>{ruta.inicio.region}, {ruta.inicio.pais}</small></div></div>
          <div className="detail-card"><div className="detail-field"><span>Destino</span><strong>{ruta.destino.nombre}</strong><small>{ruta.destino.region}, {ruta.destino.pais}</small></div></div>
          <div className="detail-field"><span>ID de ruta</span><strong>{ruta.id}</strong></div>
        </div>
      )}
    </DetailLayout>
  );
}

export function BusDetailPage() {
  const { id } = useParams<{ id: string }>();
  const result = useQuery<{ bus: Bus }>(BUS_QUERY, { variables: { id: id ?? '' }, skip: !id });
  const bus = result.data?.bus;

  return (
    <DetailLayout
      loading={result.loading}
      errorMessage={!bus && !result.loading ? getDetailError(result.error, 'El bus no fue encontrado.') : undefined}
      title={bus?.patente ?? 'Bus'}
      backTo="/buses-conductores"
      backLabel="Volver a buses"
    >
      {bus && (
        <div className="detail-grid">
          <div className="detail-field"><span>Patente</span><strong>{bus.patente}</strong></div>
          <div className="detail-field"><span>Empresa</span><strong>{bus.empresa}</strong></div>
          <div className="detail-field"><span>Estado</span><strong>{bus.estado.replace('_', ' ')}</strong></div>
          <div className="detail-field"><span>Última actualización</span><strong>{bus.updatedAt ? new Date(bus.updatedAt).toLocaleString('es-CL') : '-'}</strong></div>
          <div className="detail-field"><span>Conductor</span><strong>{bus.driver?.nombre ?? '-'}</strong><small>{bus.driver?.rut ?? ''}</small></div>
          <div className="detail-field"><span>ID</span><strong>{bus.id}</strong></div>
        </div>
      )}
    </DetailLayout>
  );
}

export function TravelDetailPage() {
  const { id } = useParams<{ id: string }>();
  const result = useQuery<{ travel: Travel }>(TRAVEL_QUERY, { variables: { id: id ?? '' }, skip: !id });
  const travel = result.data?.travel;

  return (
    <DetailLayout
      loading={result.loading}
      errorMessage={!travel && !result.loading ? getDetailError(result.error, 'El viaje no fue encontrado.') : undefined}
      title={travel ? `${travel.ruta.inicio.nombre} → ${travel.ruta.destino.nombre}` : 'Viaje'}
      backTo="/travels"
      backLabel="Volver a viajes"
    >
      {travel && (
        <>
          <div className="detail-grid">
            <div className="detail-field"><span>Ruta</span><strong>{travel.ruta.inicio.nombre} → {travel.ruta.destino.nombre}</strong></div>
            <div className="detail-field"><span>Estado</span><strong>{travel.activo ? 'Activo' : 'Inactivo'}</strong></div>
            <div className="detail-field"><span>Costo</span><strong>{formatCurrency(travel.costo, travel.divisa)}</strong></div>
            <div className="detail-field"><span>Duración</span><strong>{formatDuration(travel.duracionMinutos)}</strong></div>
            <div className="detail-field"><span>Hora de salida</span><strong>{travel.horaSalida.slice(0, 5)}</strong></div>
            <div className="detail-field"><span>Bus</span><strong>{travel.bus.patente} · {travel.bus.empresa}</strong></div>
          </div>
          <div className="day-badges" style={{ marginTop: '14px', marginBottom: '0' }}>
            {travel.diasOperacion.map((day) => <span key={day}>{formatWeekDay(day)}</span>)}
          </div>
        </>
      )}
    </DetailLayout>
  );
}
