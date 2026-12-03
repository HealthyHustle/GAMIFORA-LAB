import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Terjadi kesalahan saat memuat halaman.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[GAMIFORA ErrorBoundary]', error, info);
  }

  handleReload = () => {
    window.location.hash = '#/masuk';
    window.location.reload();
  };

  handleResetSession = () => {
    try {
      window.sessionStorage.clear();
    } catch {
    }
    window.location.hash = '#/masuk';
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <main
        style={{
          minHeight: '100dvh',
          display: 'grid',
          placeItems: 'center',
          padding: '1.5rem',
          background: 'linear-gradient(180deg, #163a1a 0%, #0d2410 100%)',
          color: '#fff7dc',
          fontFamily: "'Nunito', system-ui, sans-serif",
        }}
      >
        <section
          role="alert"
          style={{
            maxWidth: '460px',
            width: '100%',
            background: '#fbf0cf',
            color: '#2b1b0e',
            border: '4px solid #5c3a1e',
            borderRadius: '20px',
            padding: '1.5rem',
            boxShadow: '0 12px 30px rgba(0,0,0,0.4)',
            textAlign: 'center',
          }}
        >
          <h1 style={{ fontFamily: "'Lilita One', sans-serif", fontSize: '1.8rem', marginBottom: '0.5rem' }}>
            Ups! Ada Kendala Tampilan
          </h1>
          <p style={{ fontSize: '0.95rem', marginBottom: '1rem', lineHeight: 1.5 }}>
            Halaman mengalami error tak terduga. Tekan tombol di bawah untuk memuat ulang GAMIFORA.
          </p>
          {this.state.message && (
            <p
              style={{
                fontSize: '0.8rem',
                background: 'rgba(92,58,30,0.1)',
                padding: '0.5rem 0.75rem',
                borderRadius: '8px',
                marginBottom: '1rem',
                wordBreak: 'break-word',
              }}
            >
              {this.state.message}
            </p>
          )}
          <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={this.handleReload}
              style={{
                padding: '0.6rem 1.2rem',
                borderRadius: '12px',
                border: '2px solid #5c3a1e',
                background: '#ffbf26',
                color: '#2b1b0e',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Muat Ulang
            </button>
            <button
              type="button"
              onClick={this.handleResetSession}
              style={{
                padding: '0.6rem 1.2rem',
                borderRadius: '12px',
                border: '2px solid #5c3a1e',
                background: '#fff7dc',
                color: '#2b1b0e',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Kembali ke Login
            </button>
          </div>
        </section>
      </main>
    );
  }
}
