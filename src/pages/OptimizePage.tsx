import { useLazyQuery, useQuery } from '@apollo/client/react';
import { useState, type FormEvent } from 'react';
import { CITIES_QUERY } from '../graphql/rutas';
import { OPTIMIZE_MUTATION } from '../graphql/optimizer';
import type { City, OptimizationCriteria, OptimizationResult, Ruta, Travel } from '../types';
import { RUTAS_QUERY } from '../graphql/rutas';
import { formatCurrency, formatDuration, formatWeekDay } from '../utils/formatters';

const criteriaOptions: { value: OptimizationCriteria; title: string; description: string; icon: string }[] = [
  { value: 'BALANCED', title: 'Equilibrado', description: 'Mejor relación entre precio y tiempo de viaje', icon: '⚖' },
  { value: 'CHEAPEST', title: 'Más económico', description: 'La tarifa más baja disponible', icon: '$' },
  { value: 'FASTEST', title: 'Más rápido', description: 'El menor tiempo de traslado', icon: '↗' },
];

export function OptimizePage() {
  const [inicioId, setInicioId] = useState('');
  const [destinoId, setDestinoId] = useState('');
  const [criterio, setCriterio] = useState<OptimizationCriteria>('BALANCED');
  const [errorMessage, setErrorMessage] = useState('');
  const citiesResult = useQuery<{ cities: City[] }>(CITIES_QUERY, { variables: { pais: undefined } });
  const routesResult = useQuery<{ rutas: Ruta[] }>(RUTAS_QUERY, { variables: { inicioId: inicioId || undefined, destinoId: undefined } });
  const destinationIds = new Set((routesResult.data?.rutas ?? []).map((ruta) => ruta.destino.id));
  const availableDestinations = inicioId
    ? (citiesResult.data?.cities ?? []).filter((city) => city.id !== inicioId && destinationIds.has(city.id))
    : [];
  const [optimize, optimizeState] = useLazyQuery<{ optimizeRoute: OptimizationResult }>(OPTIMIZE_MUTATION, { fetchPolicy: 'network-only' });
  const result = optimizeState.data?.optimizeRoute;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage('');
    if (!inicioId || !destinoId) {
      setErrorMessage('Selecciona una ciudad de origen y una ciudad de destino.');
      return;
    }
    if (inicioId === destinoId) {
      setErrorMessage('La ciudad de origen debe ser diferente del destino.');
      return;
    }
    await optimize({ variables: { input: { inicioId, destinoId, criterio } } }).catch((error: unknown) => {
      setErrorMessage(error instanceof Error ? error.message : 'No fue posible consultar la optimización.');
    });
  };

  const invertCities = () => {
    const nextOrigin = destinoId;
    setInicioId(nextOrigin);
    setDestinoId(inicioId);
  };

  return (
    <section className="page optimize-page">
      <header className="page-header"><div><span className="eyebrow">Planificación</span><h1>Optimizar Ruta</h1></div></header>
      <form className="optimizer-panel" onSubmit={(event) => void submit(event)}>
        <div className="route-selectors">
          <label>Ciudad de origen
            <select value={inicioId} onChange={(event) => { setInicioId(event.target.value); setDestinoId(''); }}><option value="">Seleccionar origen</option>{(citiesResult.data?.cities ?? []).map((city) => <option key={city.id} value={city.id}>{city.nombre}</option>)}</select>
          </label>
          <button type="button" className="invert-button" onClick={invertCities} aria-label="Invertir origen y destino">⇄</button>
          <label>Ciudad de destino
            <select value={destinoId} onChange={(event) => setDestinoId(event.target.value)} disabled={!inicioId}><option value="">Seleccionar destino</option>{availableDestinations.map((city) => <option key={city.id} value={city.id}>{city.nombre}</option>)}</select>
          </label>
        </div>
        <fieldset className="criteria-fieldset">
          <legend>Criterio de optimización</legend>
          <div className="criteria-grid">
            {criteriaOptions.map((option) => (
              <label className={`criteria-card ${criterio === option.value ? 'active' : ''}`} key={option.value}>
                <input type="radio" name="criterio" value={option.value} checked={criterio === option.value} onChange={() => setCriterio(option.value)} />
                <span className="criteria-icon">{option.icon}</span>
                <span><strong>{option.title}</strong><small>{option.description}</small></span>
              </label>
            ))}
          </div>
        </fieldset>
        <button type="submit" className="button primary optimize-button" disabled={optimizeState.loading}>
          {optimizeState.loading ? 'Optimizando...' : 'Optimizar Ruta con IA'}
        </button>
      </form>

      {optimizeState.loading && (
        <div className="ai-loading" role="status"><span className="ai-spinner" /><div><strong>Consultando viajes disponibles</strong><p>Evaluando la mejor opción con IA...</p></div></div>
      )}

      {!optimizeState.loading && errorMessage && (
        <div className="optimizer-empty"><span>!</span><div><strong>No pudimos generar una recomendación</strong><p>{errorMessage}</p><p>Prueba otra ruta o crea viajes disponibles en <strong>/travels</strong>.</p></div></div>
      )}

      {!optimizeState.loading && !errorMessage && result && (
        <div className="optimizer-results">
          <TravelRecommendation travel={result.recommended} criterio={criterio} justificacion={result.justificacion} />
          {result.alternativas.length > 0 && (
            <section className="alternatives-section">
              <h2>Otras alternativas evaluadas</h2>
              <div className="alternatives-grid">
                {result.alternativas.map((travel) => (
                  <AlternativeCard key={travel.id} travel={travel} recommended={result.recommended} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </section>
  );
}

function TravelRecommendation({ travel, criterio, justificacion }: { travel: Travel; criterio: OptimizationCriteria; justificacion: string }) {
  const criterionLabel = criterio === 'CHEAPEST' ? 'Más económico' : criterio === 'FASTEST' ? 'Más rápido' : 'Equilibrado';
  return (
    <article className="recommended-card">
      <div className="recommended-heading"><span>RECOMENDADO</span><small>Criterio aplicado: {criterionLabel}</small></div>
      <div className="recommended-route"><strong>{travel.ruta.inicio.nombre}</strong><span>→</span><strong>{travel.ruta.destino.nombre}</strong></div>
      <div className="recommended-metrics">
        <div><span>Costo</span><strong>{formatCurrency(travel.costo, travel.divisa)}</strong></div>
        <div><span>Duración</span><strong>{formatDuration(travel.duracionMinutos)}</strong></div>
        <div><span>Salida</span><strong>{travel.horaSalida.slice(0, 5)}</strong></div>
      </div>
      <div className="recommended-bus"><span>Bus</span><strong>{travel.bus.patente} · {travel.bus.empresa}</strong><small>Conductor: {travel.bus.driver.nombre}</small></div>
      <div className="day-badges">{travel.diasOperacion.map((day) => <span key={day}>{formatWeekDay(day)}</span>)}</div>
      <aside className="ai-justification"><span className="ai-symbol">✦</span><div><strong>Justificación de IA</strong><p>{justificacion}</p></div></aside>
    </article>
  );
}

function AlternativeCard({ travel, recommended }: { travel: Travel; recommended: Travel }) {
  const priceDifference = travel.costo - recommended.costo;
  const minuteDifference = travel.duracionMinutos - recommended.duracionMinutos;
  const sign = priceDifference >= 0 ? '+' : '';
  return (
    <article className="alternative-card">
      <div className="alternative-route"><strong>{travel.ruta.inicio.nombre} → {travel.ruta.destino.nombre}</strong><span>{travel.horaSalida.slice(0, 5)}</span></div>
      <div className="alternative-values"><strong>{formatCurrency(travel.costo, travel.divisa)}</strong><span>{formatDuration(travel.duracionMinutos)}</span></div>
      <div className="differences"><span>{sign}${new Intl.NumberFormat('es-CL').format(priceDifference)} {travel.divisa}</span><span>{minuteDifference >= 0 ? '+' : ''}{minuteDifference} min</span></div>
      <small>{travel.bus.patente} · {travel.bus.empresa}</small>
    </article>
  );
}
