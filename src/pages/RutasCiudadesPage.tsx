import { useMutation, useQuery } from '@apollo/client/react';
import { Link } from 'react-router-dom';
import { useMemo, useState, type FormEvent } from 'react';
import { AdminOnly } from '../components/ProtectedRoute';
import { ConfirmModal } from '../components/ConfirmModal';
import { useNotifications } from '../context/NotificationContext';
import {
  CITIES_QUERY, CREATE_CITY_MUTATION, CREATE_RUTA_MUTATION, DELETE_CITY_MUTATION,
  DELETE_RUTA_MUTATION, RUTAS_QUERY, UPDATE_CITY_MUTATION,
} from '../graphql/rutas';
import type { City, Ruta } from '../types';

interface CityForm { nombre: string; pais: string; region: string }

export function RutasCiudadesPage() {
  const [tab, setTab] = useState<'rutas' | 'ciudades'>('rutas');
  const [country, setCountry] = useState('');
  const [citySearch, setCitySearch] = useState('');
  const [originId, setOriginId] = useState('');
  const [destinationId, setDestinationId] = useState('');
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [routeModalOpen, setRouteModalOpen] = useState(false);
  const [editingCity, setEditingCity] = useState<City | null>(null);
  const [cityForm, setCityForm] = useState<CityForm>({ nombre: '', pais: 'Chile', region: '' });
  const [routeOriginId, setRouteOriginId] = useState('');
  const [routeDestinationId, setRouteDestinationId] = useState('');
  const [confirm, setConfirm] = useState<{ type: 'city' | 'route'; id: string; name: string } | null>(null);
  const { notify } = useNotifications();

  const citiesResult = useQuery<{ cities: City[] }>(CITIES_QUERY, { variables: { pais: country || undefined } });
  const allCitiesResult = useQuery<{ cities: City[] }>(CITIES_QUERY, { variables: { pais: undefined } });
  const routesResult = useQuery<{ rutas: Ruta[] }>(RUTAS_QUERY, {
    variables: { inicioId: originId || undefined, destinoId: destinationId || undefined },
  });
  const [createCity, createCityState] = useMutation(CREATE_CITY_MUTATION);
  const [updateCity, updateCityState] = useMutation(UPDATE_CITY_MUTATION);
  const [deleteCity, deleteCityState] = useMutation(DELETE_CITY_MUTATION);
  const [createRuta, createRutaState] = useMutation(CREATE_RUTA_MUTATION);
  const [deleteRuta, deleteRutaState] = useMutation(DELETE_RUTA_MUTATION);

  const cities = useMemo(() => {
    const search = citySearch.trim().toLowerCase();
    return (citiesResult.data?.cities ?? []).filter((city) =>
      !search || `${city.nombre} ${city.region ?? ''} ${city.pais}`.toLowerCase().includes(search),
    );
  }, [citiesResult.data, citySearch]);
  const routes = routesResult.data?.rutas ?? [];
  const allCities = allCitiesResult.data?.cities ?? [];

  const openCreateCity = () => {
    setEditingCity(null);
    setCityForm({ nombre: '', pais: 'Chile', region: '' });
    setCityModalOpen(true);
  };

  const openEditCity = (city: City) => {
    setEditingCity(city);
    setCityForm({ nombre: city.nombre, pais: city.pais, region: city.region ?? '' });
    setCityModalOpen(true);
  };

  const submitCity = async (event: FormEvent) => {
    event.preventDefault();
    if (!cityForm.nombre.trim() || !cityForm.pais.trim() || !cityForm.region.trim()) {
      notify({ type: 'error', title: 'Validación', message: 'Completa nombre, país y región.' });
      return;
    }
    try {
      if (editingCity) await updateCity({ variables: { id: editingCity.id, input: cityForm } });
      else await createCity({ variables: { input: cityForm } });
      await citiesResult.refetch({ pais: country || undefined });
      await allCitiesResult.refetch({ pais: undefined });
      await routesResult.refetch();
      setCityModalOpen(false);
      notify({ type: 'success', title: 'Ciudad guardada', message: 'Los cambios se aplicaron correctamente.' });
    } catch (error) {
      notify({ type: 'error', title: 'No se pudo guardar', message: error instanceof Error ? error.message : 'Error desconocido.' });
    }
  };

  const submitRoute = async (event: FormEvent) => {
    event.preventDefault();
    if (!routeOriginId || !routeDestinationId) {
      notify({ type: 'error', title: 'Validación', message: 'Selecciona una ciudad de origen y otra de destino.' });
      return;
    }
    if (routeOriginId === routeDestinationId) {
      notify({ type: 'error', title: 'Validación', message: 'La ciudad de origen debe ser diferente del destino.' });
      return;
    }
    try {
      await createRuta({ variables: { input: { inicioId: routeOriginId, destinoId: routeDestinationId } } });
      await routesResult.refetch();
      setRouteModalOpen(false);
      setRouteOriginId('');
      setRouteDestinationId('');
      notify({ type: 'success', title: 'Ruta creada', message: 'La ruta fue registrada correctamente.' });
    } catch (error) {
      notify({ type: 'error', title: 'No se pudo crear la ruta', message: error instanceof Error ? error.message : 'Error desconocido.' });
    }
  };

  const confirmDeletion = async () => {
    if (!confirm) return;
    try {
      if (confirm.type === 'city') {
        await deleteCity({ variables: { id: confirm.id } });
        await citiesResult.refetch({ pais: country || undefined });
        await allCitiesResult.refetch({ pais: undefined });
        await routesResult.refetch();
      } else {
        await deleteRuta({ variables: { id: confirm.id } });
        await routesResult.refetch();
      }
      notify({ type: 'success', title: 'Eliminación completada', message: `${confirm.name} fue eliminado.` });
    } catch (error) {
      notify({ type: 'error', title: 'No se pudo eliminar', message: error instanceof Error ? error.message : 'Error desconocido.' });
    } finally {
      setConfirm(null);
    }
  };

  return (
    <section className="page">
      <header className="page-header">
        <div><span className="eyebrow">Catálogos</span><h1>Rutas y Ciudades</h1></div>
      </header>
      <div className="tabs">
        <button type="button" className={tab === 'rutas' ? 'active' : ''} onClick={() => setTab('rutas')}>Rutas</button>
        <button type="button" className={tab === 'ciudades' ? 'active' : ''} onClick={() => setTab('ciudades')}>Ciudades</button>
      </div>

      {tab === 'ciudades' ? (
        <>
          <div className="toolbar">
            <div className="filters">
              <select value={country} onChange={(event) => setCountry(event.target.value)} aria-label="Filtrar por país">
                <option value="">Todos los países</option>
                {[...new Set(allCities.map((city) => city.pais))].map((pais) => <option key={pais} value={pais}>{pais}</option>)}
              </select>
              <input value={citySearch} onChange={(event) => setCitySearch(event.target.value)} placeholder="Buscar ciudad, región o país" />
            </div>
            <AdminOnly><button type="button" className="button primary" onClick={openCreateCity}>Nueva ciudad</button></AdminOnly>
          </div>
          {citiesResult.loading ? <div className="empty-card">Cargando ciudades...</div> : (
            <div className="table-card">
              <table><thead><tr><th>Nombre</th><th>Región</th><th>País</th><AdminOnly><th>Acciones</th></AdminOnly></tr></thead>
                <tbody>{cities.map((city) => (
                  <tr key={city.id}><td><Link className="detail-link" to={`/ciudades/${city.id}`}>{city.nombre}</Link></td><td>{city.region ?? '-'}</td><td>{city.pais}</td>
                    <AdminOnly><td><div className="row-actions"><button type="button" className="button secondary small" onClick={() => openEditCity(city)}>Editar</button><button type="button" className="button danger small" onClick={() => setConfirm({ type: 'city', id: city.id, name: city.nombre })}>Eliminar</button></div></td></AdminOnly>
                  </tr>
                ))}</tbody>
              </table>
              {cities.length === 0 && <div className="table-empty">No hay ciudades que coincidan con los filtros.</div>}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="toolbar">
            <div className="filters">
              <select value={originId} onChange={(event) => setOriginId(event.target.value)} aria-label="Ciudad de origen"><option value="">Origen: todas</option>{allCities.map((city) => <option key={city.id} value={city.id}>{city.nombre}</option>)}</select>
              <select value={destinationId} onChange={(event) => setDestinationId(event.target.value)} aria-label="Ciudad de destino"><option value="">Destino: todos</option>{allCities.map((city) => <option key={city.id} value={city.id}>{city.nombre}</option>)}</select>
            </div>
            <AdminOnly><button type="button" className="button primary" onClick={() => setRouteModalOpen(true)}>Nueva ruta</button></AdminOnly>
          </div>
          {routesResult.loading ? <div className="empty-card">Cargando rutas...</div> : (
            <div className="table-card">
              <table><thead><tr><th>Origen</th><th>Destino</th><AdminOnly><th>Acciones</th></AdminOnly></tr></thead>
                <tbody>{routes.map((ruta) => (
                  <tr key={ruta.id}><td><Link className="detail-link" to={`/rutas/${ruta.id}`}><strong>{ruta.inicio.nombre}</strong></Link><small>{ruta.inicio.region}, {ruta.inicio.pais}</small></td><td><strong>{ruta.destino.nombre}</strong><small>{ruta.destino.region}, {ruta.destino.pais}</small></td>
                    <AdminOnly><td><button type="button" className="button danger small" onClick={() => setConfirm({ type: 'route', id: ruta.id, name: `${ruta.inicio.nombre} → ${ruta.destino.nombre}` })}>Eliminar</button></td></AdminOnly>
                  </tr>
                ))}</tbody>
              </table>
              {routes.length === 0 && <div className="table-empty">No hay rutas que coincidan con los filtros.</div>}
            </div>
          )}
        </>
      )}

      {cityModalOpen && (
        <div className="modal-backdrop"><form className="modal management-modal" onSubmit={(event) => void submitCity(event)}>
          <h2>{editingCity ? 'Editar ciudad' : 'Crear ciudad'}</h2>
          <label>Nombre<input value={cityForm.nombre} onChange={(event) => setCityForm({ ...cityForm, nombre: event.target.value })} /></label>
          <label>País<input value={cityForm.pais} onChange={(event) => setCityForm({ ...cityForm, pais: event.target.value })} /></label>
          <label>Región<input value={cityForm.region} onChange={(event) => setCityForm({ ...cityForm, region: event.target.value })} /></label>
          <div className="modal-actions"><button type="button" className="button secondary" onClick={() => setCityModalOpen(false)}>Cancelar</button><button type="submit" className="button primary" disabled={createCityState.loading || updateCityState.loading}>Guardar</button></div>
        </form></div>
      )}

      {routeModalOpen && (
        <div className="modal-backdrop"><form className="modal management-modal" onSubmit={(event) => void submitRoute(event)}>
          <h2>Crear ruta</h2>
          <label>Ciudad de origen<select value={routeOriginId} onChange={(event) => setRouteOriginId(event.target.value)}><option value="">Seleccionar</option>{allCities.map((city) => <option key={city.id} value={city.id}>{city.nombre}</option>)}</select></label>
          <label>Ciudad de destino<select value={routeDestinationId} onChange={(event) => setRouteDestinationId(event.target.value)}><option value="">Seleccionar</option>{allCities.map((city) => <option key={city.id} value={city.id}>{city.nombre}</option>)}</select></label>
          <div className="modal-actions"><button type="button" className="button secondary" onClick={() => setRouteModalOpen(false)}>Cancelar</button><button type="submit" className="button primary" disabled={createRutaState.loading}>Crear ruta</button></div>
        </form></div>
      )}

      <ConfirmModal open={Boolean(confirm)} title="Confirmar eliminación" message={`¿Eliminar ${confirm?.name ?? 'este registro'}?`} onConfirm={() => void confirmDeletion()} onCancel={() => setConfirm(null)} />
      {(deleteCityState.loading || deleteRutaState.loading) && <div className="loading-overlay">Eliminando...</div>}
    </section>
  );
}
