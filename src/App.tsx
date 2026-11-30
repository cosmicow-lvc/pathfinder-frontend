import { ApolloProvider } from '@apollo/client/react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import { apolloClient } from './apollo/client';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { OptimizePage } from './pages/OptimizePage';
import { TravelsPage } from './pages/TravelsPage';
import { RutasCiudadesPage } from './pages/RutasCiudadesPage';
import { BusesConductoresPage } from './pages/BusesConductoresPage';
import { BusDetailPage, CityDetailPage, RouteDetailPage, TravelDetailPage } from './pages/DetailPages';

export default function App() {
  return (
    <ApolloProvider client={apolloClient}>
      <NotificationProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route element={<ProtectedRoute />}>
                <Route element={<Layout />}>
                  <Route path="/optimize" element={<OptimizePage />} />
                  <Route path="/travels" element={<TravelsPage />} />
                  <Route path="/travels/:id" element={<TravelDetailPage />} />
                  <Route path="/rutas-ciudades" element={<RutasCiudadesPage />} />
                  <Route path="/ciudades/:id" element={<CityDetailPage />} />
                  <Route path="/rutas/:id" element={<RouteDetailPage />} />
                  <Route path="/buses-conductores" element={<BusesConductoresPage />} />
                  <Route path="/buses/:id" element={<BusDetailPage />} />
                </Route>
              </Route>
              <Route path="*" element={<Navigate to="/optimize" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </NotificationProvider>
    </ApolloProvider>
  );
}
