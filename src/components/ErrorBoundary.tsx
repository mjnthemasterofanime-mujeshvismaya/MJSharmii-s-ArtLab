import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center px-6 bg-[#101114] text-[#D5D0CB]">
          <div className="max-w-lg w-full border border-[#D5D0CB]/20 p-8 bg-[#172D50]/30">
            <p className="font-brand text-xs uppercase tracking-[0.2em] text-[#D5D0CB]/65 font-semibold mb-2">
              Studio Notice
            </p>
            <h1 className="text-3xl font-editorial font-medium mb-3 text-[#D5D0CB]">Unable to complete request</h1>
            <p className="text-sm text-[#D5D0CB]/75 mb-6 leading-relaxed">
              We encountered a temporary issue loading this view. Please refresh or return to the gallery home.
            </p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="btn-3d-primary px-5 py-2.5 text-sm font-brand font-medium rounded-sm"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
