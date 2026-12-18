import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { LanguageProvider } from './contexts/LanguageContext'
import HomePage from './pages/HomePage'
import PWAInstallModal from './components/PWAInstallModal'
import LoadingScreen from './components/LoadingScreen'
import { settingsAPI } from './services/api'
import './App.css'
import './styles/greek-key-patterns.css'

const BookingPage = React.lazy(() => import('./pages/BookingPage'))
const StatisticsPage = React.lazy(() => import('./pages/StatisticsPage'))
const AdminPage = React.lazy(() => import('./pages/AdminPage'))
const BarberSelectPage = React.lazy(() => import('./pages/BarberSelectPage'))
const MaintenancePage = React.lazy(() => import('./pages/MaintenancePage'))

function App() {
  const [loading, setLoading] = useState(true)
  // Bakım Modu Ayarı - Gerçek ortamda backendden veya env'den çekilebilir
  const [maintenanceMode, setMaintenanceMode] = useState(false)
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches;

  useEffect(() => {
    let active = true
    const checkMaintenance = async () => {
      try {
        const response = await settingsAPI.getMaintenanceMode()
        if (active) setMaintenanceMode(response.data.maintenanceMode)
      } catch (error) {
        console.error('Error fetching maintenance mode:', error)
      } finally {
        if (active) setLoading(false)
      }
    }

    // Track visit (once per session)
    const trackSiteVisit = async () => {
      const visited = sessionStorage.getItem('site_visited');
      if (!visited) {
        try {
          await settingsAPI.trackVisit();
          sessionStorage.setItem('site_visited', 'true');
        } catch (err) {
          console.error('Visit tracking failed', err);
        }
      }
    };

    trackSiteVisit();

    // Keep the existing upper bound when the maintenance endpoint is slow.
    const timer = setTimeout(() => setLoading(false), 2000)
    checkMaintenance()
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [])

  if (loading) {
    return <LoadingScreen />
  }

  return (
    <LanguageProvider>
      <Router>
        <div className="app">
          <React.Suspense fallback={<LoadingScreen />}>
          <Routes>
            {/* Admin paneli her zaman aktif kalmalı */}
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/admin/:tab" element={<AdminPage />} />
            <Route path="/admin/stats" element={<StatisticsPage />} />

            {/* Bakım modu aktifse tüm sayfalar Bakım Sayfasına yönlenir */}
            {maintenanceMode ? (
              <>
                <Route path="/" element={<MaintenancePage />} />
                <Route path="*" element={<MaintenancePage />} />
              </>
            ) : isStandalone ? (
              <>
                <Route path="/" element={<BookingPage />} />
                <Route path="/randevu" element={<BookingPage />} />
                <Route path="/randevu/:barberId" element={<BookingPage />} />
                <Route path="*" element={<BookingPage />} />
              </>
            ) : (
              <>
                <Route path="/" element={<HomePage />} />
                <Route path="/berber-sec" element={<BarberSelectPage />} />
                <Route path="/randevu" element={<BookingPage />} />
                <Route path="/randevu/:barberId" element={<BookingPage />} />
                <Route path="*" element={<HomePage />} />
              </>
            )}
          </Routes>
          </React.Suspense>
          <PWAInstallModal />
        </div>
      </Router>
    </LanguageProvider>
  )
}

export default App

