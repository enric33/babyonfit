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
            return response.json().catch(() => {
                // Si el JSON es inválido, devolver un objeto de error
                return { error: 'Error en la respuesta del servidor' };
            });
        })
        .then(data => {
            // Si la respuesta tiene un error (status no 200), asegurarse de devolverlo
            return data;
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
    if (localStorage.getItem('jwt')) {
        return JSON.parse(localStorage.getItem('jwt'));
    } else {
        return false;
    }
};
