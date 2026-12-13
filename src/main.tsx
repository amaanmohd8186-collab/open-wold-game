import { Component, ErrorInfo, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface BoundaryState {
  hasError: boolean;
}

class RootErrorBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Prevent blank screen in production deployments
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-[100dvh] w-screen items-center justify-center bg-[#0b0e17] p-6 text-center text-[#f8fafc]">
          <div className="max-w-md rounded-2xl border border-[#f43f5e]/40 bg-[#111827] p-8 shadow-xl">
            <h1 className="font-display text-2xl font-bold">Leonida VI</h1>
            <p className="mt-3 text-sm text-[#cbd5e1]">
              Display reset needed. Tap below to reload the game cleanly.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 cursor-pointer rounded-xl bg-[#f43f5e] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Reload Game
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <RootErrorBoundary>
    <App />
  </RootErrorBoundary>,
);
