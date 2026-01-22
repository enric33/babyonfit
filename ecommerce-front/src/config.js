// Detectar automáticamente la URL del backend basándose en la URL actual
const getApiUrl = () => {
    // Si hay una variable de entorno, usarla (tiene prioridad)
    if (process.env.REACT_APP_API_URL) {
        return process.env.REACT_APP_API_URL;
    }
    
    // Solo en modo desarrollo: detectar automáticamente la IP del servidor
    // En producción, esto no se ejecuta por seguridad
    const isDevelopment = process.env.NODE_ENV === 'development';
    
    if (isDevelopment && typeof window !== 'undefined') {
        const hostname = window.location.hostname;
        // Si es localhost, usar localhost para el backend también
        if (hostname === 'localhost' || hostname === '127.0.0.1') {
            return 'http://localhost:8000/api';
        }
        // Si es una IP de red (como 192.168.x.x), usar esa misma IP para el backend
        return `http://${hostname}:8000/api`;
    }
    
    // En producción: usar solo localhost o la variable de entorno
    // Por seguridad, en producción no se detecta automáticamente la IP
    return 'http://localhost:8000/api';
};

export const API = getApiUrl();
