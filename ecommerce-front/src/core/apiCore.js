import { API } from "../config";
import queryString from "query-string";
import { handleUnauthorized } from "../auth";

export const getProducts = sortBy => {
    return fetch(`${API}/products?sortBy=${sortBy}&order=desc&limit=6`, {
        method: "GET"
    })
        .then(response => {
            return response.json();
        })
        .catch(err => {
            console.log(err);
            return { error: 'Error fetching products' };
        });
};

export const list = params => {
    const query = queryString.stringify(params);
    console.log("query", query);
    return fetch(`${API}/products/search?${query}`, {
        method: "GET"
    })
        .then(response => {
            return response.json();
        })
        .catch(err => {
            console.log(err);
            return { error: 'Error searching products' };
        });
};

export const read = productId => {
    return fetch(`${API}/product/${productId}`, {
        method: "GET"
    })
        .then(response => {
            return response.json();
        })
        .catch(err => {
            console.log(err);
            return { error: 'Error fetching product' };
        });
};

export const listRelated = productId => {
    return fetch(`${API}/products/related/${productId}`, {
        method: "GET"
    })
        .then(response => {
            return response.json();
        })
        .catch(err => {
            console.log(err);
            return { error: 'Error fetching related products' };
        });
};

export const getBraintreeClientToken = (userId, token) => {
    return fetch(`${API}/braintree/getToken/${userId}`, {
        method: "GET",
        headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        }
    })
        .then(response => {
            // Verificar si la respuesta es exitosa antes de parsear JSON
            if (!response.ok) {
                // Si la respuesta no es exitosa, intentar parsear JSON si es posible
                // Si no, devolver un error genérico
                return response.text().then(text => {
                    try {
                        const json = JSON.parse(text);
                        if (response.status === 401) {
                            handleUnauthorized();
                            return { error: json.error || json.message || 'No autorizado. Por favor, inicia sesión nuevamente.' };
                        }
                        return { error: json.message || json.error || 'Error getting payment token' };
                    } catch (e) {
                        // Si no es JSON, probablemente es HTML (página de error)
                        if (response.status === 401) {
                            handleUnauthorized();
                            return { error: 'No autorizado. Por favor, inicia sesión nuevamente.' };
                        }
                        return { error: `Error getting payment token (${response.status})` };
                    }
                });
            }
            return response.json();
        })
        .catch(err => {
            console.log(err);
            return { error: 'Error getting payment token' };
        });
};

export const processPayment = (userId, token, paymentData) => {
    return fetch(`${API}/braintree/payment/${userId}`, {
        method: "POST",
        headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(paymentData)
    })
        .then(response => {
            // Verificar si la respuesta es exitosa antes de parsear JSON
            if (!response.ok) {
                return response.text().then(text => {
                    try {
                        const json = JSON.parse(text);
                        if (response.status === 401) {
                            handleUnauthorized();
                            return { error: json.error || json.message || 'No autorizado. Por favor, inicia sesión nuevamente.' };
                        }
                        return { error: json.message || json.error || 'Error processing payment' };
                    } catch (e) {
                        if (response.status === 401) {
                            handleUnauthorized();
                            return { error: 'No autorizado. Por favor, inicia sesión nuevamente.' };
                        }
                        return { error: `Error processing payment (${response.status})` };
                    }
                });
            }
            return response.json();
        })
        .catch(err => {
            console.log(err);
            return { error: 'Error processing payment' };
        });
};

export const createOrder = (userId, token, createOrderData) => {
    return fetch(`${API}/order/create/${userId}`, {
        method: "POST",
        headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ order: createOrderData })
    })
        .then(response => {
            // Verificar si la respuesta es exitosa antes de parsear JSON
            if (!response.ok) {
                return response.text().then(text => {
                    try {
                        const json = JSON.parse(text);
                        if (response.status === 401) {
                            handleUnauthorized();
                            return { error: json.error || json.message || 'No autorizado. Por favor, inicia sesión nuevamente.' };
                        }
                        return { error: json.message || json.error || 'Error creating order' };
                    } catch (e) {
                        if (response.status === 401) {
                            handleUnauthorized();
                            return { error: 'No autorizado. Por favor, inicia sesión nuevamente.' };
                        }
                        return { error: `Error creating order (${response.status})` };
                    }
                });
            }
            return response.json();
        })
        .catch(err => {
            console.log(err);
            return { error: 'Error creating order' };
        });
};

export const getUserCart = (userId, token) => {
    return fetch(`${API}/user/${userId}/cart`, {
        method: "GET",
        headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        }
    })
        .then(response => {
            // Verificar si la respuesta es exitosa antes de parsear JSON
            if (!response.ok) {
                return response.text().then(text => {
                    try {
                        const json = JSON.parse(text);
                        if (response.status === 401) {
                            handleUnauthorized();
                            return { error: json.error || json.message || 'No autorizado. Por favor, inicia sesión nuevamente.' };
                        }
                        return { error: json.message || json.error || 'Error getting user cart' };
                    } catch (e) {
                        if (response.status === 401) {
                            handleUnauthorized();
                            return { error: 'No autorizado. Por favor, inicia sesión nuevamente.' };
                        }
                        return { error: `Error getting user cart (${response.status})` };
                    }
                });
            }
            return response.json();
        })
        .catch(err => {
            console.log(err);
            return { error: 'Error getting user cart' };
        });
};

export const saveUserCart = (userId, token, cart) => {
    return fetch(`${API}/user/${userId}/cart`, {
        method: "PUT",
        headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ cart })
    })
        .then(response => {
            // Verificar si la respuesta es exitosa antes de parsear JSON
            if (!response.ok) {
                return response.text().then(text => {
                    try {
                        const json = JSON.parse(text);
                        if (response.status === 401) {
                            handleUnauthorized();
                            return { error: json.error || json.message || 'No autorizado. Por favor, inicia sesión nuevamente.' };
                        }
                        return { error: json.message || json.error || 'Error saving user cart' };
                    } catch (e) {
                        if (response.status === 401) {
                            handleUnauthorized();
                            return { error: 'No autorizado. Por favor, inicia sesión nuevamente.' };
                        }
                        return { error: `Error saving user cart (${response.status})` };
                    }
                });
            }
            return response.json();
        })
        .catch(err => {
            console.log(err);
            return { error: 'Error saving user cart' };
        });
};
