import { useAuth } from './context/AuthContext';
import AppRoutes from './routes/AppRoutes';

function App() {
  const { isLoading, idleWarning, resetIdleTimer } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Idle warning banner — shown when session is about to expire */}
      {idleWarning && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-yellow-100 px-4 py-2 text-center text-sm text-yellow-800 shadow-md">
          Your session will expire due to inactivity.{' '}
          <button
            onClick={resetIdleTimer}
            className="ml-2 font-medium text-yellow-900 underline hover:no-underline"
          >
            Stay Signed In
          </button>
        </div>
      )}

      <AppRoutes />
    </div>
  );
}

export default App;
