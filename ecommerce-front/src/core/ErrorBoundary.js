import React from 'react';

export class ErrorBoundary extends React.Component {
    state = { 
        hasError: false,
        error: null,
        errorInfo: null
    };

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error('ErrorBoundary capturó un error:', error);
        console.error('Error info:', errorInfo);
        this.setState({
            error,
            errorInfo
        });
        
        // Intentar resetear el error después de 3 segundos (solo en desarrollo o para recuperación automática)
        // En producción, es mejor que el usuario recargue manualmente
    }

    handleReset = () => {
        this.setState({ hasError: false, error: null, errorInfo: null });
    };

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
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => window.location.reload()}
                        >
                            Recargar página
                        </button>
                        <button
                            type="button"
                            className="btn btn-outline-primary"
                            onClick={() => window.location.href = '/'}
                        >
                            Ir al inicio
                        </button>
                    </div>
                    {process.env.NODE_ENV === 'development' && this.state.error && (
                        <details style={{ marginTop: '2rem', textAlign: 'left', maxWidth: '600px' }}>
                            <summary style={{ cursor: 'pointer', color: '#666' }}>Detalles del error (solo desarrollo)</summary>
                            <pre style={{ 
                                background: '#f5f5f5', 
                                padding: '1rem', 
                                borderRadius: '4px',
                                overflow: 'auto',
                                fontSize: '0.85rem'
                            }}>
                                {this.state.error.toString()}
                                {this.state.errorInfo && this.state.errorInfo.componentStack}
                            </pre>
                        </details>
                    )}
                </div>
            );
        }
        return this.props.children;
    }
}

export default ErrorBoundary;
