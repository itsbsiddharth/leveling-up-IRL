import { Toaster as Notifications } from 'sonner';
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { GameProvider } from "@/context/GameContext";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import Landing from './pages/Landing';
import { PopupProvider, usePopup } from "@/context/PopupContext";
import { GamePopups } from "@/components/popups/GamePopups";
import { lazy, Suspense, useState, useEffect, Component, ErrorInfo } from "react";
import { setPopupContextRef } from "@/utils/popupUtils";
const MusicPlayer = lazy(() => import("@/components/ui/MusicPlayer"));
import Background from "@/components/layout/Background";

// Eager load the main page for better initial load
import Index from "./pages/Index";
import Navbar from "./components/layout/Navbar";

// Error boundary component to catch rendering errors
class ErrorBoundary extends Component<
  { children: React.ReactNode, fallback?: React.ReactNode },
  { hasError: boolean, error: Error | null }
> {
  constructor(props: { children: React.ReactNode, fallback?: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("React Error Boundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }
      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 text-white">
          <div className="cyber-panel p-6 border border-cyber-red max-w-lg w-full">
            <h2 className="text-xl font-bold text-cyber-red mb-4">Something went wrong</h2>
            <p className="mb-4">The application encountered an error:</p>
            <div className="bg-black/50 p-4 rounded-md overflow-auto mb-4">
              <pre className="text-xs text-gray-300">{this.state.error?.toString()}</pre>
            </div>
            <button 
              className="cyber-panel border border-cyber-blue py-2 px-4 text-cyber-blue"
              onClick={() => window.location.reload()}
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const PageLoader = () => (
  <div role="status" className="min-h-screen grid place-items-center text-cyan-200">
    <span className="motion-safe:animate-pulse">Loading...</span>
  </div>
);

const AppFallback = () => (
  <div role="alert" className="min-h-screen grid place-content-center gap-4 text-center">
    <h2>Leveling Up IRL could not open this page.</h2>
    <button className="text-cyan-300 underline" onClick={() => window.location.reload()}>Reload</button>
  </div>
);

// Lazy load other pages to improve initial page load
const Profile = lazy(() => import("./pages/Profile"));
const Timer = lazy(() => import("./pages/Timer"));
const Achievements = lazy(() => import("./pages/Achievements"));
const Quests = lazy(() => import("./pages/Quests"));
const NotFound = lazy(() => import("./pages/NotFound"));

// Create a memory-optimized query client with better caching
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000,   // 10 minutes (garbage collection time)
      retry: 1, // Reduce retry attempts
    },
  },
});

const AnimatedRoutes = () => {
  const location = useLocation();
  const [musicOpen, setMusicOpen] = useState(false);
  const { currentUser } = useAuth();
  const [firstVisit] = useState(() => {
    if (location.pathname !== '/' || location.search || location.hash ||
        window.matchMedia('(display-mode: standalone)').matches ||
        window.location.hostname === 'localhost' && 'Capacitor' in window) return false;
    try {
      return !localStorage.getItem('leveling-up:played') &&
        !sessionStorage.getItem('grindirl:guest:progress') &&
        !Object.keys(localStorage).some(key => key.startsWith('grindirl-quests-'));
    } catch { return false; }
  });
  const [entered, setEntered] = useState(false);
  const landing = location.pathname === '/about' ||
    (firstVisit && !entered && !currentUser && location.pathname === '/' && !location.search);

  useEffect(() => {
    if (landing) return;
    setEntered(true);
    try { localStorage.setItem('leveling-up:played', '1'); } catch { /* Session only */ }
  }, [landing]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname]);

  if (landing) return <Landing />;

  return (
    <>
      <Background />
      <ErrorBoundary>
        <AnimatePresence mode="wait" initial={false}>
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={
              <ErrorBoundary>
                <Index />
              </ErrorBoundary>
            } />
            <Route path="/profile" element={
              <ErrorBoundary>
                <Suspense fallback={<PageLoader />}>
                  <Profile />
                </Suspense>
              </ErrorBoundary>
            } />
            <Route path="/timer" element={
              <ErrorBoundary>
                <Suspense fallback={<PageLoader />}>
                  <Timer />
                </Suspense>
              </ErrorBoundary>
            } />
            <Route path="/achievements" element={
              <ErrorBoundary>
                <Suspense fallback={<PageLoader />}>
                  <Achievements />
                </Suspense>
              </ErrorBoundary>
            } />
            <Route path="/quests" element={
              <ErrorBoundary>
                <Suspense fallback={<PageLoader />}>
                  <Quests />
                </Suspense>
              </ErrorBoundary>
            } />
            <Route path="*" element={
              <ErrorBoundary>
                <Suspense fallback={<PageLoader />}>
                  <NotFound />
                </Suspense>
              </ErrorBoundary>
            } />
          </Routes>
        </AnimatePresence>
      </ErrorBoundary>
      
      {/* Render Navbar separately to ensure it's always visible */}
      <ErrorBoundary>
        <Navbar onMusic={() => setMusicOpen(open => !open)} musicOpen={musicOpen} />
        {musicOpen && <Suspense fallback={null}><MusicPlayer /></Suspense>}
      </ErrorBoundary>
    </>
  );
};

// Initialize popup context for global access
const PopupInitializer = ({ children }: { children: React.ReactNode }) => {
  const popupContext = usePopup();
  
  useEffect(() => {
    // Set the popup context reference for global access
    setPopupContextRef(popupContext);
  }, [popupContext]);
  
  return <>{children}</>;
};

const App = () => {
  return (
    <ErrorBoundary fallback={<AppFallback />}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <AuthProvider>
            <GameProvider>
              <PopupProvider>
                <PopupInitializer>
                  <Toaster />
                  <Notifications theme="dark" position="top-center" />
                  <GamePopups />
                  <BrowserRouter>
                    <AnimatedRoutes />
                  </BrowserRouter>
                </PopupInitializer>
              </PopupProvider>
            </GameProvider>
          </AuthProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
};

export default App;
