import { API } from '../config';

export const signup = user => {
    return fetch(`${API}/signup`, {
        method: 'POST',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(user)
    })
        .then(response => {
            return response.json();
        })
        .catch(err => {
            console.log(err);
            return { error: 'Error al crear cuenta. Intenta de nuevo.' };
        });
};

export const signin = user => {
    return fetch(`${API}/signin`, {
        method: 'POST',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(user)
    })
        .then(response => {
            // Verificar si la respuesta es exitosa antes de parsear JSON
            if (!response.ok) {
                return response.text().then(text => {
                    try {
                        const json = JSON.parse(text);
                        return { error: json.error || 'Error al iniciar sesión' };
                    } catch (e) {
                        return { error: `Error al iniciar sesión (${response.status})` };
                    }
                });
            }
            return response.json();
        })
        .catch(err => {
            console.error('Signin fetch error:', err);
            return { error: 'Error al iniciar sesión. Verifica tus credenciales.' };
        });
};

export const authenticate = (data, next) => {
    if (typeof window !== 'undefined') {
        localStorage.setItem('jwt', JSON.stringify(data));
        next();
    }
};

export const signout = next => {
    if (typeof window !== 'undefined') {
        // Eliminar el JWT y vaciar el carrito local
        localStorage.removeItem('jwt');
        localStorage.removeItem('cart');
        next();
        return fetch(`${API}/signout`, {
            method: 'GET'
        })
            .then(response => {
                console.log('signout', response);
            })
            .catch(err => console.log(err));
    }
};

export const isAuthenticated = () => {
    if (typeof window == 'undefined') {
        return false;
    }
    const jwt = localStorage.getItem('jwt');
    if (jwt) {
        try {
            const parsed = JSON.parse(jwt);
            // Validar que tenga la estructura esperada
            if (parsed && parsed.token && parsed.user && parsed.user._id) {
                return parsed;
            } else {
                // Si el formato es inválido, limpiar el localStorage
                console.warn('Token con formato inválido, limpiando...');
                localStorage.removeItem('jwt');
                return false;
            }
        } catch (e) {
            // Si no se puede parsear, limpiar el localStorage
            console.warn('Error al parsear token, limpiando...', e);
            localStorage.removeItem('jwt');
            return false;
        }
    } else {
        return false;
    }
};

// Función helper para manejar errores 401 (token expirado o inválido)
export const handleUnauthorized = () => {
    if (typeof window !== 'undefined') {
        // Limpiar el token y el carrito
        localStorage.removeItem('jwt');
        localStorage.removeItem('cart');
        // Redirigir al login si no estamos ya ahí
        if (window.location.pathname !== '/signin') {
            window.location.href = '/signin';
        }
    }
};
