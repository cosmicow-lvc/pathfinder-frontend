import { useMutation, useQuery } from '@apollo/client/react';
import { Link } from 'react-router-dom';
import { useState, type FormEvent } from 'react';
import { AdminOnly } from '../components/ProtectedRoute';
import { useNotifications } from '../context/NotificationContext';
import { CITIES_QUERY, RUTAS_QUERY } from '../graphql/rutas';
import { BUSES_QUERY } from '../graphql/buses';
import { CREATE_TRAVEL_MUTATION, TRAVELS_QUERY, UPDATE_TRAVEL_MUTATION } from '../graphql/travels';
import type { Bus, City, Ruta, Travel } from '../types';
import { formatCurrency, formatDuration, formatWeekDay } from '../utils/formatters';

interface TravelForm {
  rutaId: string;
  busId: string;
  costo: string;
  divisa: string;
  duracionMinutos: string;
  horaSalida: string;
  diasOperacion: number[];
  activo: boolean;
}

const emptyForm: TravelForm = {
  rutaId: '', busId: '', costo: '0', divisa: 'CLP', duracionMinutos: '60',
  horaSalida: '08:00', diasOperacion: [1, 2, 3, 4, 5], activo: true,
};

export function TravelsPage() {
  const [inicioId, setInicioId] = useState('');
  const [destinoId, setDestinoId] = useState('');
  const [diaOperacion, setDiaOperacion] = useState('');
  const [soloActivos, setSoloActivos] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Travel | null>(null);
  const [form, setForm] = useState<TravelForm>(emptyForm);
  const { notify } = useNotifications();

  const travelResult = useQuery<{ travels: Travel[] }>(TRAVELS_QUERY, {
    variables: { filter: { inicioId: inicioId || undefined, destinoId: destinoId || undefined, diaOperacion: diaOperacion ? Number(diaOperacion) : undefined, soloActivos } },
  });
  const citiesResult = useQuery<{ cities: City[] }>(CITIES_QUERY, { variables: { pais: undefined } });
  const routesResult = useQuery<{ rutas: Ruta[] }>(RUTAS_QUERY, { variables: { inicioId: undefined, destinoId: undefined } });
  const busesResult = useQuery<{ buses: Bus[] }>(BUSES_QUERY, { variables: { estado: undefined } });
  const [createTravel, createState] = useMutation(CREATE_TRAVEL_MUTATION);
  const [updateTravel, updateState] = useMutation(UPDATE_TRAVEL_MUTATION);

  const travels = travelResult.data?.travels ?? [];
  const cities = citiesResult.data?.cities ?? [];
  const routes = routesResult.data?.rutas ?? [];
  const buses = busesResult.data?.buses ?? [];
  const activeBuses = buses.filter((bus) => bus.estado === 'ACTIVO');

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (travel: Travel) => {
    setEditing(travel);
    setForm({
      rutaId: travel.ruta.id,
      busId: travel.bus.id,
      costo: String(travel.costo),
      divisa: travel.divisa,
      duracionMinutos: String(travel.duracionMinutos),
      horaSalida: travel.horaSalida.slice(0, 5),
      diasOperacion: travel.diasOperacion,
      activo: travel.activo,
    });
    setModalOpen(true);
  };

  const toggleDay = (day: number) => {
    setForm((current) => ({
      ...current,
      diasOperacion: current.diasOperacion.includes(day)
        ? current.diasOperacion.filter((item) => item !== day)
        : [...current.diasOperacion, day].sort((a, b) => a - b),
    }));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const costo = Number(form.costo);
    const duracion = Number(form.duracionMinutos);
    if (!Number.isInteger(costo) || costo < 0) {
      notify({ type: 'error', title: 'Validación', message: 'El costo debe ser un entero igual o mayor a cero.' });
      return;
    }
    if (!Number.isInteger(duracion) || duracion < 1) {
      notify({ type: 'error', title: 'Validación', message: 'La duración debe ser al menos 1 minuto.' });
      return;
    }
    if (form.diasOperacion.length === 0) {
      notify({ type: 'error', title: 'Validación', message: 'Selecciona al menos un día de operación.' });
      return;
    }
    if (!editing && (!form.rutaId || !form.busId)) {
      notify({ type: 'error', title: 'Validación', message: 'Selecciona una ruta y un bus.' });
      return;
    }
    if (!editing) {
      const selectedBus = buses.find((bus) => bus.id === form.busId);
      if (!selectedBus || selectedBus.estado !== 'ACTIVO') {
        notify({ type: 'error', title: 'Validación', message: 'El viaje solo puede asignarse a un bus activo.' });
        return;
      }
    }
    if (editing && form.activo && editing.bus.estado !== 'ACTIVO') {
      notify({ type: 'error', title: 'Validación', message: 'No puedes activar el viaje porque su bus no está activo.' });
      return;
    }
    try {
      if (editing) {
        await updateTravel({
          variables: {
            id: editing.id,
            input: {
              costo, divisa: form.divisa, duracionMinutos: duracion,
              horaSalida: form.horaSalida, diasOperacion: form.diasOperacion, activo: form.activo,
            },
          },
        });
      } else {
        await createTravel({
          variables: {
            input: {
              rutaId: form.rutaId, busId: form.busId, costo, divisa: form.divisa,
              duracionMinutos: duracion, horaSalida: form.horaSalida, diasOperacion: form.diasOperacion,
            },
          },
        });
      }
      await travelResult.refetch();
      setModalOpen(false);
      notify({ type: 'success', title: editing ? 'Viaje actualizado' : 'Viaje creado', message: 'Los cambios se aplicaron correctamente.' });
    } catch (error) {
      notify({ type: 'error', title: 'No se pudo guardar', message: error instanceof Error ? error.message : 'Error desconocido.' });
    }
  };

  const toggleActive = async (travel: Travel) => {
    if (!travel.activo && travel.bus.estado !== 'ACTIVO') {
      notify({ type: 'error', title: 'Bus no activo', message: 'No puedes activar el viaje porque el bus asociado no está activo.' });
      return;
    }
    try {
      await updateTravel({ variables: { id: travel.id, input: { activo: !travel.activo } } });
      await travelResult.refetch();
      notify({ type: 'success', title: 'Estado actualizado', message: `El viaje quedó ${travel.activo ? 'inactivo' : 'activo'}.` });
    } catch (error) {
      notify({ type: 'error', title: 'No se pudo cambiar el estado', message: error instanceof Error ? error.message : 'Error desconocido.' });
    }
  };

  return (
    <section className="page">
      <header className="page-header"><div><span className="eyebrow">Operación</span><h1>Viajes</h1></div></header>
      <div className="toolbar">
        <div className="filters travel-filters">
          <select value={inicioId} onChange={(event) => setInicioId(event.target.value)} aria-label="Ciudad origen"><option value="">Origen: todas</option>{cities.map((city) => <option key={city.id} value={city.id}>{city.nombre}</option>)}</select>
          <select value={destinoId} onChange={(event) => setDestinoId(event.target.value)} aria-label="Ciudad destino"><option value="">Destino: todas</option>{cities.map((city) => <option key={city.id} value={city.id}>{city.nombre}</option>)}</select>
          <select value={diaOperacion} onChange={(event) => setDiaOperacion(event.target.value)} aria-label="Día de operación">
            <option value="">Todos los días</option>{[1, 2, 3, 4, 5, 6, 7].map((day) => <option key={day} value={day}>{formatWeekDay(day, false)}</option>)}
          </select>
          <label className="switch-label"><input type="checkbox" checked={soloActivos} onChange={(event) => setSoloActivos(event.target.checked)} /> Solo activos</label>
        </div>
        <AdminOnly><button type="button" className="button primary" onClick={openCreate}>Nuevo viaje</button></AdminOnly>
      </div>

      {travelResult.loading ? <div className="empty-card">Cargando viajes...</div> : (
        <div className="travel-grid">
          {travels.map((travel) => (
            <article className="travel-card" key={travel.id}>
              <div className="travel-card-header"><div><Link className="detail-link" to={`/travels/${travel.id}`}><span className="route-city">{travel.ruta.inicio.nombre}</span><span className="route-arrow">→</span><span className="route-city">{travel.ruta.destino.nombre}</span></Link></div><span className={`status-badge ${travel.activo ? 'status-active' : 'status-inactive'}`}>{travel.activo ? 'Activo' : 'Inactivo'}</span></div>
              <div className="travel-details">
                <div><span>Bus</span><strong>{travel.bus.patente}</strong><small>{travel.bus.empresa}</small></div>
                <div><span>Horario</span><strong>{travel.horaSalida.slice(0, 5)}</strong><small>{formatDuration(travel.duracionMinutos)}</small></div>
                <div><span>Costo</span><strong>{formatCurrency(travel.costo, travel.divisa)}</strong></div>
              </div>
              <div className="day-badges">{travel.diasOperacion.map((day) => <span key={day}>{formatWeekDay(day)}</span>)}</div>
              <div className="travel-card-footer">
                <span className={`status-badge ${travel.bus.estado === 'ACTIVO' ? 'status-active' : travel.bus.estado === 'EN_MANTENCION' ? 'status-warning' : 'status-inactive'}`}>{travel.bus.estado.replace('_', ' ')}</span>
                <AdminOnly>
                  <div className="row-actions"><button type="button" className="button secondary small" onClick={() => openEdit(travel)}>Editar</button><label className="active-switch"><input type="checkbox" checked={travel.activo} onChange={() => void toggleActive(travel)} disabled={updateState.loading} /><span>{travel.activo ? 'Activo' : 'Inactivo'}</span></label></div>
                </AdminOnly>
              </div>
            </article>
          ))}
          {travels.length === 0 && <div className="empty-card travel-empty">No hay viajes que coincidan con los filtros.</div>}
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop"><form className="modal management-modal travel-modal" onSubmit={(event) => void submit(event)}>
          <h2>{editing ? 'Editar viaje' : 'Crear viaje'}</h2>
          {!editing && <>
            <label>Ruta<select value={form.rutaId} onChange={(event) => setForm({ ...form, rutaId: event.target.value })}><option value="">Seleccionar ruta</option>{routes.map((ruta) => <option key={ruta.id} value={ruta.id}>{ruta.inicio.nombre} → {ruta.destino.nombre}</option>)}</select></label>
            <label>Bus<select value={form.busId} onChange={(event) => setForm({ ...form, busId: event.target.value })}><option value="">Seleccionar bus activo</option>{activeBuses.map((bus) => <option key={bus.id} value={bus.id}>{bus.patente} - {bus.empresa}</option>)}</select></label>
            {form.busId && buses.find((bus) => bus.id === form.busId)?.estado !== 'ACTIVO' && <p className="bus-warning">Advertencia: este bus no está activo y el viaje será rechazado.</p>}
          </>}
          <div className="form-grid">
            <label>Costo<input type="number" min="0" step="1" value={form.costo} onChange={(event) => setForm({ ...form, costo: event.target.value })} /></label>
            <label>Divisa<select value={form.divisa} onChange={(event) => setForm({ ...form, divisa: event.target.value })}><option value="CLP">CLP</option><option value="USD">USD</option><option value="PEN">PEN</option><option value="ARS">ARS</option></select></label>
            <label>Duración (minutos)<input type="number" min="1" step="1" value={form.duracionMinutos} onChange={(event) => setForm({ ...form, duracionMinutos: event.target.value })} /></label>
            <label>Hora de salida<input type="time" value={form.horaSalida} onChange={(event) => setForm({ ...form, horaSalida: event.target.value })} /></label>
          </div>
          <fieldset className="day-picker"><legend>Días de operación</legend><div>{[1, 2, 3, 4, 5, 6, 7].map((day) => <button type="button" key={day} className={form.diasOperacion.includes(day) ? 'active' : ''} onClick={() => toggleDay(day)}>{formatWeekDay(day)}</button>)}</div></fieldset>
          {editing && <label className="active-switch editing-switch"><input type="checkbox" checked={form.activo} onChange={(event) => setForm({ ...form, activo: event.target.checked })} /> Viaje activo</label>}
          <div className="modal-actions"><button type="button" className="button secondary" onClick={() => setModalOpen(false)}>Cancelar</button><button type="submit" className="button primary" disabled={createState.loading || updateState.loading}>{editing ? 'Guardar cambios' : 'Crear viaje'}</button></div>
        </form></div>
      )}
    </section>
  );
}
