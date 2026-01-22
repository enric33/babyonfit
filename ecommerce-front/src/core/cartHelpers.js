import { API } from '../config';
import { read } from './apiCore';

// Función para sincronizar los productos del carrito con los datos actuales del backend
export const syncCartProducts = async () => {
    if (typeof window === 'undefined') {
        return [];
    }

    const cart = getCart();
    if (cart.length === 0) {
        return cart;
    }

    try {
        // Obtener datos actualizados de cada producto del backend
        const updatedCart = await Promise.all(
            cart.map(async (cartItem) => {
                try {
                    // Obtener el producto actualizado del backend
                    const updatedProduct = await read(cartItem._id);
                    
                    if (updatedProduct && !updatedProduct.error) {
                        // Mantener la cantidad del carrito y actualizar el resto de la información
                        return {
                            ...updatedProduct,
                            count: cartItem.count || 1
                        };
                    } else {
                        // Si el producto no existe o hay error, mantener el item original
                        console.warn(`Producto ${cartItem._id} no encontrado, manteniendo datos del carrito`);
                        return cartItem;
                    }
                } catch (error) {
                    console.error(`Error al sincronizar producto ${cartItem._id}:`, error);
                    // En caso de error, mantener el item original
                    return cartItem;
                }
            })
        );

        // Actualizar el localStorage con los productos sincronizados
        localStorage.setItem('cart', JSON.stringify(updatedCart));
        syncCartToBackend(updatedCart);
        
        return updatedCart;
    } catch (error) {
        console.error('Error al sincronizar el carrito:', error);
        // En caso de error, retornar el carrito original
        return cart;
    }
};

// Función helper para sincronizar el carrito con el backend
const syncCartToBackend = (cart) => {
    if (typeof window !== 'undefined') {
        try {
            const authData = localStorage.getItem('jwt');
            if (authData) {
                const { user, token } = JSON.parse(authData);
                if (user && token) {
                    // Llamar a la API directamente para evitar dependencias circulares
                    fetch(`${API}/user/${user._id}/cart`, {
                        method: "PUT",
                        headers: {
                            Accept: "application/json",
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${token}`
                        },
                        body: JSON.stringify({ cart })
                    }).catch(err => {
                        console.error('Error syncing cart to backend:', err);
                    });
                }
            }
        } catch (err) {
            console.error('Error syncing cart:', err);
        }
    }
};

export const addItem = (item = [], count = 0, next = f => f) => {
    let cart = [];
    if (typeof window !== 'undefined') {
        if (localStorage.getItem('cart')) {
            cart = JSON.parse(localStorage.getItem('cart'));
        }
        cart.push({
            ...item,
            count: 1
        });

        // remove duplicates
        // build an Array from new Set and turn it back into array using Array.from
        // so that later we can re-map it
        // new set will only allow unique values in it
        // so pass the ids of each object/product
        // If the loop tries to add the same value again, it'll get ignored
        // ...with the array of ids we got on when first map() was used
        // run map() on it again and return the actual product from the cart

        cart = Array.from(new Set(cart.map(p => p._id))).map(id => {
            return cart.find(p => p._id === id);
        });

        localStorage.setItem('cart', JSON.stringify(cart));
        syncCartToBackend(cart);
        next();
    }
};

export const itemTotal = () => {
    if (typeof window !== 'undefined') {
        if (localStorage.getItem('cart')) {
            return JSON.parse(localStorage.getItem('cart')).length;
        }
    }
    return 0;
};

export const getCart = () => {
    if (typeof window !== 'undefined') {
        if (localStorage.getItem('cart')) {
            return JSON.parse(localStorage.getItem('cart'));
        }
    }
    return [];
};

export const updateItem = (productId, count) => {
    let cart = [];
    if (typeof window !== 'undefined') {
        if (localStorage.getItem('cart')) {
            cart = JSON.parse(localStorage.getItem('cart'));
        }

        cart.forEach((product, i) => {
            if (product._id === productId) {
                cart[i].count = count;
            }
        });

        localStorage.setItem('cart', JSON.stringify(cart));
        syncCartToBackend(cart);
    }
};

export const removeItem = productId => {
    let cart = [];
    if (typeof window !== 'undefined') {
        if (localStorage.getItem('cart')) {
            cart = JSON.parse(localStorage.getItem('cart'));
        }

        cart.forEach((product, i) => {
            if (product._id === productId) {
                cart.splice(i, 1);
            }
        });

        localStorage.setItem('cart', JSON.stringify(cart));
        syncCartToBackend(cart);
    }
    return cart;
};

export const emptyCart = next => {
    if (typeof window !== 'undefined') {
        localStorage.removeItem('cart');
        syncCartToBackend([]);
        next();
    }
};
