import React from 'react';

export class ErrorBoundary extends React.Component {
    state = { hasError: false };

    static getDerivedStateFromError(error) {
        // Ignorar errores de removeChild que no son críticos
        if (error && error.message && error.message.includes('removeChild')) {
            console.warn('Error de removeChild ignorado (no crítico):', error);
            return { hasError: false };
        }
        return { hasError: true };
    }

    componentDidCatch(error, info) {
        // Ignorar errores de removeChild que no son críticos
        if (error && error.message && error.message.includes('removeChild')) {
            console.warn('Error de removeChild ignorado (no crítico):', error);
            return;
        }
        console.error('ErrorBoundary:', error, info);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{
                    padding: '2rem',
                    textAlign: 'center',
                    minHeight: '200px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    fontFamily: 'sans-serif'
                }}>
                    <h2 style={{ marginBottom: '1rem', color: '#333' }}>Algo ha fallado</h2>
                    <p style={{ marginBottom: '1.5rem', color: '#666' }}>
                        Por favor, recarga la página e inténtalo de nuevo.
                    </p>
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => window.location.reload()}
                    >
                        Recargar página
                    </button>
                </div>
            );
        }
        return this.props.children;
    }
}

export default ErrorBoundary;
