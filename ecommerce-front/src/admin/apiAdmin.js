import { API } from '../config';

export const createProduct = (userId, token, product) => {
    return fetch(`${API}/product/create/${userId}`, {
        method: 'POST',
        headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`
        },
        body: product
    })
        .then(response => {
            return response.json();
        })
        .catch(err => {
            console.log(err);
        });
};

export const listOrders = (userId, token) => {
    return fetch(`${API}/order/list/${userId}`, {
        method: 'GET',
        headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`
        }
    })
        .then(response => {
            return response.json();
        })
        .catch(err => {
            console.log(err);
            return { error: 'Error in API call' };
        });
};

export const getStatusValues = (userId, token) => {
    return fetch(`${API}/order/status-values/${userId}`, {
        method: 'GET',
        headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`
        }
    })
        .then(response => {
            return response.json();
        })
        .catch(err => {
            console.log(err);
            return { error: 'Error in API call' };
        });
};

export const updateOrderStatus = (userId, token, orderId, status) => {
    return fetch(`${API}/order/${orderId}/status/${userId}`, {
        method: 'PUT',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status, orderId })
    })
        .then(response => {
            return response.json();
        })
        .catch(err => {
            console.log(err);
            return { error: 'Error in API call' };
        });
};

/**
 * to perform crud on product
 * get all products
 * get a single product
 * update single product
 * delete single product
 */

export const getProducts = () => {
    const url = `${API}/products?limit=10000&_=${Date.now()}`;
    console.log('[getProducts] GET', url);
    return fetch(url, { method: 'GET', cache: 'no-store' })
        .then(response => {
            console.log('[getProducts] status', response.status, response.statusText);
            if (response.status === 304) {
                console.warn('[getProducts] 304 Not Modified - posible caché, reintenta');
                return { error: 'Caché (304)' };
            }
            if (!response.ok) {
                return { error: `HTTP ${response.status}` };
            }
            return response.json();
        })
        .then(data => {
            if (Array.isArray(data)) {
                console.log('[getProducts] recibidos', data.length, 'productos');
            } else if (data && data.error) {
                console.log('[getProducts] error', data.error);
            }
            return data;
        })
        .catch(err => {
            console.error('[getProducts] catch', err);
            return { error: 'Error in API call' };
        });
};

export const deleteProduct = (productId, userId, token) => {
    return fetch(`${API}/product/${productId}/${userId}`, {
        method: 'DELETE',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
        }
    })
        .then(response => {
            return response.json();
        })
        .catch(err => {
            console.log(err);
            return { error: 'Error in API call' };
        });
};

export const getProduct = productId => {
    return fetch(`${API}/product/${productId}`, {
        method: 'GET'
    })
        .then(response => {
            return response.json();
        })
        .catch(err => {
            console.log(err);
            return { error: 'Error in API call' };
        });
};

export const updateProduct = (productId, userId, token, product) => {
    const url = `${API}/product/${productId}/${userId}`;
    console.log('[updateProduct] PUT', url, 'body FormData');
    return fetch(url, {
        method: 'PUT',
        headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`
        },
        body: product
    })
        .then(response => {
            console.log('[updateProduct] status', response.status, response.statusText);
            return response.json();
        })
        .then(data => {
            if (data && data.error) {
                console.error('[updateProduct] error respuesta', data.error);
            } else if (data && data._id) {
                console.log('[updateProduct] OK', data._id, data.name, data.price);
            } else {
                console.warn('[updateProduct] respuesta inesperada', data);
            }
            return data;
        })
        .catch(err => {
            console.error('[updateProduct] catch', err);
            return { error: 'Error in API call' };
        });
};
