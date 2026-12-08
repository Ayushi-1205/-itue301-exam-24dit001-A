import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';
import './App.css';

// Lazy-load AgentPanel so its bundle is loaded only when accessed by an agent
const AgentPanel = lazy(() => import('./pages/AgentPanel'));

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <NavBar />

          <main className="main-content">
            <Routes>
              {/* Public route */}
              <Route path="/" element={<LoginPage />} />

              {/* Protected customer/agent routes */}
              <Route
                path="/book"
                element={
                  <ProtectedRoute>
                    <BookParcelPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/my-parcels"
                element={
                  <ProtectedRoute>
                    <MyParcelsPage />
                  </ProtectedRoute>
                }
              />

              {/* Agent-only protected route with React.lazy + Suspense */}
              <Route
                path="/agent"
                element={
                  <ProtectedRoute requiredRole="agent">
                    <Suspense
                      fallback={
                        <section className="page-container">
                          <div className="card loading-box">
                            Loading Agent Panel...
                          </div>
                        </section>
                      }
                    >
                      <AgentPanel />
                    </Suspense>
                  </ProtectedRoute>
                }
              />

              {/* Redirect unknown routes to login */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
