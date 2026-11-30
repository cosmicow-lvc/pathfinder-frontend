import { useMutation, useQuery } from '@apollo/client/react';
import { Link } from 'react-router-dom';
import { useState, type FormEvent } from 'react';
import { ConfirmModal } from '../components/ConfirmModal';
import { AdminOnly } from '../components/ProtectedRoute';
import { StatusBadge } from '../components/StatusBadge';
import { useNotifications } from '../context/NotificationContext';
import {
  BUSES_QUERY, CHANGE_BUS_STATUS_MUTATION, CREATE_BUS_MUTATION, CREATE_DRIVER_MUTATION, DRIVERS_QUERY,
} from '../graphql/buses';
import type { Bus, BusStatus, Driver } from '../types';

type FleetStatus = 'TODOS' | BusStatus;

export function BusesConductoresPage() {
  const [tab, setTab] = useState<'buses' | 'drivers'>('buses');
  const [status, setStatus] = useState<FleetStatus>('TODOS');
  const [busModalOpen, setBusModalOpen] = useState(false);
  const [driverModalOpen, setDriverModalOpen] = useState(false);
  const [busForm, setBusForm] = useState({ patente: '', empresa: '', driverId: '' });
  const [driverForm, setDriverForm] = useState({ nombre: '', rut: '', telefono: '' });
  const [statusConfirm, setStatusConfirm] = useState<{ bus: Bus; estado: BusStatus } | null>(null);
  const { notify } = useNotifications();

  const busesResult = useQuery<{ buses: Bus[] }>(BUSES_QUERY, { variables: { estado: status === 'TODOS' ? undefined : status } });
  const driversResult = useQuery<{ drivers: Driver[] }>(DRIVERS_QUERY);
  const [createBus, createBusState] = useMutation(CREATE_BUS_MUTATION);
  const [createDriver, createDriverState] = useMutation(CREATE_DRIVER_MUTATION);
  const [changeStatus, changeStatusState] = useMutation(CHANGE_BUS_STATUS_MUTATION);

  const buses = busesResult.data?.buses ?? [];
  const drivers = driversResult.data?.drivers ?? [];
  const activeDrivers = drivers.filter((driver) => driver.activo);

  const submitBus = async (event: FormEvent) => {
    event.preventDefault();
    if (!busForm.patente.trim() || !busForm.empresa.trim() || !busForm.driverId) {
      notify({ type: 'error', title: 'Validación', message: 'Completa patente, empresa y conductor.' });
      return;
    }
    try {
      await createBus({ variables: { input: { patente: busForm.patente.trim().toUpperCase(), empresa: busForm.empresa.trim(), driverId: busForm.driverId } } });
      await busesResult.refetch();
      setBusModalOpen(false);
      setBusForm({ patente: '', empresa: '', driverId: '' });
      notify({ type: 'success', title: 'Bus creado', message: 'El bus quedó registrado como ACTIVO.' });
    } catch (error) {
      notify({ type: 'error', title: 'No se pudo crear el bus', message: error instanceof Error ? error.message : 'Error desconocido.' });
    }
  };

  const submitDriver = async (event: FormEvent) => {
    event.preventDefault();
    const rut = driverForm.rut.trim().toUpperCase();
    const validRut = /^(\d{1,2}\.\d{3}\.\d{3}-[\dK])$/.test(rut) || /^(\d{7,8}-[\dK])$/.test(rut);
    if (!driverForm.nombre.trim() || !driverForm.telefono.trim()) {
      notify({ type: 'error', title: 'Validación', message: 'Completa nombre y teléfono.' });
      return;
    }
    if (!validRut) {
      notify({ type: 'error', title: 'RUT inválido', message: 'Usa el formato chileno 12.345.678-9 o 12345678-9.' });
      return;
    }
    try {
      await createDriver({ variables: { input: { nombre: driverForm.nombre.trim(), telefono: driverForm.telefono.trim(), rut } } });
      await driversResult.refetch();
      setDriverModalOpen(false);
      setDriverForm({ nombre: '', rut: '', telefono: '' });
      notify({ type: 'success', title: 'Conductor creado', message: 'El conductor fue registrado correctamente.' });
    } catch (error) {
      notify({ type: 'error', title: 'No se pudo crear el conductor', message: error instanceof Error ? error.message : 'Error desconocido.' });
    }
  };

  const requestStatusChange = (bus: Bus, estado: BusStatus) => {
    if (bus.estado === estado) return;
    if (estado === 'EN_MANTENCION' || estado === 'INACTIVO') {
      setStatusConfirm({ bus, estado });
      return;
    }
    void applyStatus(bus, estado);
  };

  const applyStatus = async (bus: Bus, estado: BusStatus) => {
    try {
      await changeStatus({ variables: { id: bus.id, estado } });
      await busesResult.refetch();
      notify({ type: 'success', title: 'Estado actualizado', message: `${bus.patente} ahora está ${estado.replace('_', ' ').toLowerCase()}.` });
    } catch (error) {
      notify({ type: 'error', title: 'No se pudo cambiar el estado', message: error instanceof Error ? error.message : 'Error desconocido.' });
    }
  };

  const confirmStatusChange = async () => {
    if (!statusConfirm) return;
    await applyStatus(statusConfirm.bus, statusConfirm.estado);
    setStatusConfirm(null);
  };

  const statusClass = (value: BusStatus) => value === 'ACTIVO' ? 'status-active' : value === 'EN_MANTENCION' ? 'status-warning' : 'status-inactive';

  return (
    <section className="page">
      <header className="page-header"><div><span className="eyebrow">Flota</span><h1>Buses y Conductores</h1></div></header>
      <div className="tabs">
        <button type="button" className={tab === 'buses' ? 'active' : ''} onClick={() => setTab('buses')}>Buses</button>
        <button type="button" className={tab === 'drivers' ? 'active' : ''} onClick={() => setTab('drivers')}>Conductores</button>
      </div>

      {tab === 'buses' ? (
        <>
          <div className="toolbar">
            <div className="filters">
              <select value={status} onChange={(event) => setStatus(event.target.value as FleetStatus)} aria-label="Filtrar buses por estado">
                <option value="TODOS">Todos los estados</option>
                <option value="ACTIVO">Activo</option>
                <option value="EN_MANTENCION">En mantención</option>
                <option value="INACTIVO">Inactivo</option>
              </select>
            </div>
            <AdminOnly><button type="button" className="button primary" onClick={() => setBusModalOpen(true)}>Nuevo bus</button></AdminOnly>
          </div>
          {busesResult.loading ? <div className="empty-card">Cargando buses...</div> : (
            <div className="table-card">
              <table>
                <thead><tr><th>Patente</th><th>Empresa</th><th>Conductor asignado</th><th>Estado</th><th>Última actualización</th><AdminOnly><th>Cambiar estado</th></AdminOnly></tr></thead>
                <tbody>{buses.map((bus) => (
                  <tr key={bus.id}>
                    <td><Link className="detail-link" to={`/buses/${bus.id}`}><strong>{bus.patente}</strong></Link></td>
                    <td>{bus.empresa}</td>
                    <td>{bus.driver ? <><strong>{bus.driver.nombre}</strong><small>{bus.driver.rut}</small></> : <span>-</span>}</td>
                    <td><span className={`status-badge ${statusClass(bus.estado)}`}><StatusBadge active={bus.estado === 'ACTIVO'} status={bus.estado.replace('_', ' ')} /></span></td>
                    <td>{bus.updatedAt ? new Date(bus.updatedAt).toLocaleString('es-CL') : '-'}</td>
                    <AdminOnly><td>
                      <select className="status-select" value={bus.estado} onChange={(event) => requestStatusChange(bus, event.target.value as BusStatus)} disabled={changeStatusState.loading}>
                        <option value="ACTIVO">Activo</option><option value="EN_MANTENCION">En mantención</option><option value="INACTIVO">Inactivo</option>
                      </select>
                    </td></AdminOnly>
                  </tr>
                ))}</tbody>
              </table>
              {buses.length === 0 && <div className="table-empty">No hay buses con ese estado.</div>}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="toolbar"><div /><AdminOnly><button type="button" className="button primary" onClick={() => setDriverModalOpen(true)}>Nuevo conductor</button></AdminOnly></div>
          {driversResult.loading ? <div className="empty-card">Cargando conductores...</div> : (
            <div className="table-card">
              <table><thead><tr><th>Nombre</th><th>RUT</th><th>Teléfono</th><th>Estado</th></tr></thead>
                <tbody>{drivers.map((driver) => <tr key={driver.id}><td><strong>{driver.nombre}</strong></td><td>{driver.rut}</td><td>{driver.telefono}</td><td><StatusBadge active={driver.activo} /></td></tr>)}</tbody>
              </table>
              {drivers.length === 0 && <div className="table-empty">No hay conductores registrados.</div>}
            </div>
          )}
        </>
      )}

      {busModalOpen && (
        <div className="modal-backdrop"><form className="modal management-modal" onSubmit={(event) => void submitBus(event)}>
          <h2>Crear bus</h2>
          <label>Patente<input value={busForm.patente} onChange={(event) => setBusForm({ ...busForm, patente: event.target.value.toUpperCase() })} placeholder="ABCD-12" /></label>
          <label>Empresa<input value={busForm.empresa} onChange={(event) => setBusForm({ ...busForm, empresa: event.target.value })} /></label>
          <label>Conductor<select value={busForm.driverId} onChange={(event) => setBusForm({ ...busForm, driverId: event.target.value })}><option value="">Seleccionar conductor activo</option>{activeDrivers.map((driver) => <option key={driver.id} value={driver.id}>{driver.nombre} - {driver.rut}</option>)}</select></label>
          <div className="modal-actions"><button type="button" className="button secondary" onClick={() => setBusModalOpen(false)}>Cancelar</button><button type="submit" className="button primary" disabled={createBusState.loading}>Crear bus</button></div>
        </form></div>
      )}

      {driverModalOpen && (
        <div className="modal-backdrop"><form className="modal management-modal" onSubmit={(event) => void submitDriver(event)}>
          <h2>Crear conductor</h2>
          <label>Nombre<input value={driverForm.nombre} onChange={(event) => setDriverForm({ ...driverForm, nombre: event.target.value })} /></label>
          <label>RUT<input value={driverForm.rut} onChange={(event) => setDriverForm({ ...driverForm, rut: event.target.value })} placeholder="12.345.678-9" /></label>
          <label>Teléfono<input value={driverForm.telefono} onChange={(event) => setDriverForm({ ...driverForm, telefono: event.target.value })} placeholder="+56 9 6123 4567" /></label>
          <div className="modal-actions"><button type="button" className="button secondary" onClick={() => setDriverModalOpen(false)}>Cancelar</button><button type="submit" className="button primary" disabled={createDriverState.loading}>Crear conductor</button></div>
        </form></div>
      )}

      <ConfirmModal
        open={Boolean(statusConfirm)}
        title="Cambiar estado del bus"
        message="Este cambio desactivará automáticamente todos los viajes asociados a este bus por el evento bus.status.changed."
        onConfirm={() => void confirmStatusChange()}
        onCancel={() => setStatusConfirm(null)}
      />
    </section>
  );
}
