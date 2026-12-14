import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';
import ApiReferenceModal from './components/ApiReferenceModal';
import GroqStatusModal from './components/GroqStatusModal';
import CommandDashboard from './pages/CommandDashboard';
import ListingScanner from './pages/ListingScanner';
import UrlInspector from './pages/UrlInspector';
import Home from './pages/Home';
import Analyze from './pages/Analyze';
import AiAgent from './pages/AiAgent';
import Results from './pages/Results';
import Dashboard from './pages/Dashboard';
import About from './pages/About';
import { checkHealth } from './services/api';
import { getAnalysisHistory } from './services/historyStorage';

function AppShell() {
  const navigate = useNavigate();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [apiModalOpen, setApiModalOpen] = useState(false);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState(null);
  const [sessionCount, setSessionCount] = useState(() => getAnalysisHistory().length);
  const [apiStatus, setApiStatus] = useState({
    checked: false,
    ok: false,
    groqConfigured: false,
    model: 'llama-3.3-70b-versatile',
  });

  const refreshHealth = useCallback(() => {
    checkHealth()
      .then((data) => {
        setApiStatus({
          checked: true,
          ok: data?.status === 'ok',
          groqConfigured: Boolean(data?.groqConfigured),
          model: data?.model || 'llama-3.3-70b-versatile',
        });
      })
      .catch(() => {
        setApiStatus({
          checked: true,
          ok: false,
          groqConfigured: false,
          model: 'llama-3.3-70b-versatile',
        });
      });
  }, []);

  useEffect(() => {
    refreshHealth();
  }, [refreshHealth]);

  const refreshSessionCount = useCallback(() => {
    setSessionCount(getAnalysisHistory().length);
  }, []);

  const handleSelectScenario = (scenario) => {
    setSelectedScenario({ ...scenario, _ts: Date.now() });
    const scannerPaths = ['/', '/analyze', '/listing-scanner', '/url-inspector'];
    if (!scannerPaths.includes(window.location.pathname)) {
      navigate('/');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#090C0F] text-slate-100">
      <Navbar
        apiStatus={apiStatus}
        sessionCount={sessionCount}
        onSelectScenario={handleSelectScenario}
        onOpenApiModal={() => setApiModalOpen(true)}
        onToggleMobileSidebar={() => setMobileSidebarOpen((p) => !p)}
      />

      <div className="flex flex-1">
        <Sidebar
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          onOpenStatusModal={() => setStatusModalOpen(true)}
          onOpenApiModal={() => setApiModalOpen(true)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <main className="flex-1 p-4 sm:p-6 lg:p-7">
            <Routes>
              <Route
                path="/"
                element={
                  <CommandDashboard
                    selectedScenario={selectedScenario}
                    onHistoryChange={refreshSessionCount}
                  />
                }
              />
              <Route
                path="/listing-scanner"
                element={
                  <ListingScanner
                    selectedScenario={selectedScenario}
                    onHistoryChange={refreshSessionCount}
                  />
                }
              />
              <Route
                path="/url-inspector"
                element={
                  <UrlInspector
                    selectedScenario={selectedScenario}
                    onHistoryChange={refreshSessionCount}
                  />
                }
              />
              <Route
                path="/analyze"
                element={
                  <Analyze
                    selectedScenario={selectedScenario}
                    onHistoryChange={refreshSessionCount}
                  />
                }
              />
              <Route path="/ai-agent" element={<AiAgent />} />
              <Route path="/results" element={<Results />} />
              <Route path="/results/:id" element={<Results />} />
              <Route
                path="/dashboard"
                element={<Dashboard onHistoryChange={refreshSessionCount} />}
              />
              <Route path="/home" element={<Home />} />
              <Route path="/about" element={<About />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </div>

      <ApiReferenceModal open={apiModalOpen} onClose={() => setApiModalOpen(false)} />
      <GroqStatusModal
        open={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
        apiStatus={apiStatus}
        onRefresh={refreshHealth}
      />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
