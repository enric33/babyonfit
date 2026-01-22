import React, { useState, useEffect, useRef } from 'react';
import { getBraintreeClientToken, processPayment, createOrder } from './apiCore';
import { emptyCart } from './cartHelpers';
import { isAuthenticated } from '../auth';
import { Link } from 'react-router-dom';
import dropin from 'braintree-web-drop-in';

const Checkout = ({ products, setRun = f => f, run = undefined }) => {
    const dropInRef = useRef(null);
    const [data, setData] = useState({
        loading: false,
        success: false,
        clientToken: null,
        error: '',
        instance: {},
        fullName: '',
        phone: ''
    });

    const userId = isAuthenticated() && isAuthenticated().user._id;
    const token = isAuthenticated() && isAuthenticated().token;

    const getToken = (userId, token) => {
        // Solo obtener el token si el usuario está autenticado
        if (!userId || !token) {
            return;
        }
        
        getBraintreeClientToken(userId, token).then(data => {
            if (data && data.error) {
                console.log(data.error);
                setData(prev => ({ ...prev, error: data.error }));
            } else if (data && data.clientToken) {
                console.log(data);
                setData(prev => ({ ...prev, clientToken: data.clientToken }));
            }
        }).catch(err => {
            console.error('Error getting Braintree token:', err);
            // No establecer error si el usuario no está autenticado
            if (userId && token) {
                setData(prev => ({ ...prev, error: 'Error al obtener el token de pago' }));
            }
        });
    };

    useEffect(() => {
        // Solo obtener el token si el usuario está autenticado
        if (userId && token) {
        getToken(userId, token);
        }
    }, [userId, token]);

    const instanceRef = useRef(null);

    useEffect(() => {
        let isMounted = true;
        // Capturar referencias al inicio del efecto para usar en cleanup
        const currentDropInRef = dropInRef.current;
        
        // Si no hay productos, hacer cleanup seguro y salir
        if (products.length === 0) {
            const safeCleanup = async () => {
                if (instanceRef.current) {
                    try {
                        await instanceRef.current.teardown();
                    } catch (err) {
                        // Ignorar todos los errores cuando el carrito está vacío
                    }
                    instanceRef.current = null;
                }
                // No limpiar innerHTML ni actualizar estado cuando el componente se está desmontando
            };
            safeCleanup();
            return () => {
                isMounted = false;
            };
        }
        
        if (!data.clientToken || !currentDropInRef) {
            return () => {
                isMounted = false;
            };
        }

        const cleanup = async () => {
            if (instanceRef.current) {
                try {
                    await instanceRef.current.teardown();
                } catch (err) {
                    // Ignorar todos los errores de teardown, especialmente removeChild
                }
                instanceRef.current = null;
            }
            // Solo actualizar estado si el componente sigue montado
            if (isMounted) {
                try {
                    setData(prev => ({ ...prev, instance: {} }));
                } catch (e) {
                    // Ignorar errores de actualización de estado
                }
            }
            // No limpiar innerHTML aquí, se hace en el cleanup final
        };

        const initializeDropin = async () => {
            await cleanup();
            
            // Verificar que el componente sigue montado y hay productos
            if (!isMounted || products.length === 0) return;
            
            // Verificar nuevamente la referencia antes de usar
            const ref = dropInRef.current;
            if (!ref || !data.clientToken) return;
            
            // Crear dropin con PayPal habilitado - usa estilos oficiales por defecto
            dropin.create({
                authorization: data.clientToken,
                container: ref,
                paypal: {
                    flow: 'checkout'
                },
                card: {
                    cardholderName: {
                        required: false
                    }
                }
            }, (createErr, dropinInstance) => {
                // Verificar que el componente sigue montado antes de actualizar estado
                if (!isMounted || products.length === 0) return;
                
                if (createErr) {
                    // Si falla con PayPal, intentar sin PayPal (solo tarjetas de crédito)
                    console.warn('PayPal not available, using credit card only:', createErr.message);
                    const ref2 = dropInRef.current;
                    if (ref2 && isMounted) {
                        try {
                            ref2.innerHTML = '';
                        } catch (e) {
                            // Ignorar errores al limpiar
                        }
                    }
                    
                    if (ref2 && isMounted && products.length > 0) {
                        dropin.create({
                            authorization: data.clientToken,
                            container: ref2,
                            card: {
                                cardholderName: {
                                    required: false
                                }
                            }
                        }, (createErr2, dropinInstance2) => {
                            if (!isMounted || products.length === 0) return;
                            if (createErr2) {
                                console.error('Error creating dropin:', createErr2);
                                if (isMounted) {
                                    setData(prev => ({ ...prev, error: 'Error cargando las opciones de pago. Actualiza la página.' }));
                                }
                                return;
                            }
                            instanceRef.current = dropinInstance2;
                            if (isMounted) {
                                setData(prev => ({ ...prev, instance: dropinInstance2, error: '' }));
                            }
                        });
                    }
                } else {
                    instanceRef.current = dropinInstance;
                    if (isMounted) {
                        setData(prev => ({ ...prev, instance: dropinInstance, error: '' }));
                    }
                }
            });
        };

        initializeDropin();

        return () => {
            isMounted = false;
            const currentInstance = instanceRef.current;
            
            if (currentInstance) {
                // Hacer teardown de forma segura, capturando todos los errores
                currentInstance.teardown().catch((err) => {
                    // Ignorar TODOS los errores de teardown, especialmente removeChild
                    // ya que React puede estar removiendo el nodo al mismo tiempo
                });
                instanceRef.current = null;
            }
            // NO actualizar estado después de desmontar - puede causar errores
            // NO limpiar innerHTML - React se encarga de remover el nodo
        };
    }, [data.clientToken, products.length]);

    const handleFullName = event => {
        setData(prev => ({ ...prev, fullName: event.target.value }));
    };

    const handlePhone = event => {
        setData(prev => ({ ...prev, phone: event.target.value }));
    };

    const getTotal = () => {
        const total = products.reduce((currentValue, nextValue) => {
            return currentValue + nextValue.count * nextValue.price;
        }, 0);
        return total.toFixed(2);
    };

    const showCheckout = () => {
        const total = parseFloat(getTotal());
        // Solo mostrar el botón de iniciar sesión si hay total > 0
        if (total === 0) {
            return null;
        }
        
        return isAuthenticated() ? (
            <div>{showDropIn()}</div>
        ) : (
            <div className="checkout-signin-wrapper">
            <Link to="/signin">
                    <button className="btn btn-primary checkout-signin-button">Inicia sesión para pagar</button>
            </Link>
            </div>
        );
    };

    const buy = () => {
        if (data.loading) {
            return;
        }
        
        setData(prev => ({ ...prev, loading: true, error: '' }));
        const instance = instanceRef.current || data.instance;
        
        // Verificar que la instancia existe y no está destruida
        if (!instance || !instanceRef.current) {
            setData(prev => ({ ...prev, loading: false, error: 'El método de pago no se ha inicializado' }));
            return;
        }

        // Verificar que la instancia no está destruida intentando acceder a una propiedad segura
        try {
            if (typeof instance.requestPaymentMethod !== 'function') {
                setData(prev => ({ ...prev, loading: false, error: 'El método de pago no está disponible. Por favor, recarga la página.' }));
                return;
            }
        } catch (err) {
            if (err.code === 'METHOD_CALLED_AFTER_TEARDOWN') {
                setData(prev => ({ ...prev, loading: false, error: 'El método de pago expiró. Por favor, recarga la página.' }));
                return;
            }
            throw err;
        }

        let nonce;
        instance
            .requestPaymentMethod()
            .then(paymentMethodData => {
                nonce = paymentMethodData.nonce;
                const paymentData = {
                    paymentMethodNonce: nonce,
                    amount: getTotal()
                };

                processPayment(userId, token, paymentData)
                    .then(response => {
                        console.log('Payment response:', response);
                        
                        if (!response.success || !response.transaction) {
                            const errorMessage = response.message || 'Payment failed';
                            setData(prev => ({ 
                                ...prev, 
                                loading: false, 
                                error: errorMessage 
                            }));
                            return;
                        }

                        const createOrderData = {
                            products: products,
                            transaction_id: response.transaction.id,
                            amount: response.transaction.amount,
                            fullName: data.fullName,
                            phone: data.phone
                        };

                        createOrder(userId, token, createOrderData)
                            .then(response => {
                                emptyCart(() => {
                                    setRun(!run);
                                    console.log('payment success and empty cart');
                                    // Limpiar la instancia antes de resetear el estado
                                    if (instanceRef.current) {
                                        try {
                                            instanceRef.current.teardown().catch(() => {});
                                        } catch (err) {
                                            // Ignorar errores si ya fue destruido
                                        }
                                        instanceRef.current = null;
                                    }
                                    setData(prev => ({
                                        ...prev,
                                        loading: false,
                                        success: true,
                                        fullName: '',
                                        phone: '',
                                        instance: {},
                                        clientToken: null
                                    }));
                                    // Regenerar token solo si el usuario sigue autenticado
                                    const currentUserId = isAuthenticated() && isAuthenticated().user._id;
                                    const currentToken = isAuthenticated() && isAuthenticated().token;
                                    if (currentUserId && currentToken) {
                                        setTimeout(() => {
                                            getToken(currentUserId, currentToken);
                                        }, 500);
                                    }
                                });
                            })
                            .catch(error => {
                                console.log(error);
                                setData(prev => ({ ...prev, loading: false }));
                            });
                    })
                    .catch(error => {
                        console.log(error);
                        setData(prev => ({ ...prev, loading: false, error: 'El pago falló. Intenta nuevamente.' }));
                    });
            })
            .catch(error => {
                // Manejar específicamente el error de teardown
                if (error.code === 'METHOD_CALLED_AFTER_TEARDOWN') {
                    setData(prev => ({ 
                        ...prev, 
                        error: 'La sesión de pago expiró. Por favor, recarga la página.', 
                        loading: false 
                    }));
                } else {
                    setData(prev => ({ ...prev, error: error.message, loading: false }));
                }
            });
    };

    const showDropIn = () => (
        <div onBlur={() => setData(prev => ({ ...prev, error: '' }))} className="checkout-container">
            {data.clientToken !== null && products.length > 0 ? (
                <div className="checkout-wrapper">
                    <div className="form-group mb-4">
                        <label className="checkout-label">Nombre completo</label>
                        <input
                            onChange={handleFullName}
                            type="text"
                            className="form-control checkout-input"
                            value={data.fullName}
                            placeholder="Tu nombre completo"
                        />
                    </div>

                    <div className="form-group mb-4">
                        <label className="checkout-label">Teléfono de contacto</label>
                        <input
                            onChange={handlePhone}
                            type="tel"
                            className="form-control checkout-input"
                            value={data.phone}
                            placeholder="Tu número de teléfono"
                        />
                    </div>

                    <div className="payment-method-wrapper mb-4">
                        <label className="checkout-label">💳 Método de pago</label>
                        <div 
                            ref={dropInRef} 
                            className="braintree-dropin-container-official"
                        ></div>
                    </div>
                    
                    <button 
                        onClick={buy} 
                        className="btn btn-success btn-block checkout-pay-btn"
                        disabled={data.loading || !data.instance || Object.keys(data.instance).length === 0}
                    >
                        {data.loading ? (
                            <>
                                <span className="spinner-border spinner-border-sm mr-2" role="status" aria-hidden="true"></span>
                                Procesando...
                            </>
                        ) : (
                            '💳 Pagar ahora'
                        )}
                    </button>
                </div>
            ) : null}
        </div>
    );

    const showError = error => (
        <div className="alert alert-danger" style={{ display: error ? '' : 'none' }}>
            {error}
        </div>
    );

    const showSuccess = success => (
        <div className="alert alert-info" style={{ display: success ? '' : 'none' }}>
            ¡Gracias! Tu pago se realizó con éxito.
        </div>
    );

    const showLoading = loading => loading && (
        <div className="checkout-loading">
            <div className="loading-spinner"></div>
            <p>Procesando tu pago...</p>
        </div>
    );

    const total = parseFloat(getTotal());

    return (
        <div className="checkout-section">
            {total > 0 && (
                <div className="checkout-total-card">
                    <div className="total-label">Total a pagar</div>
                    <div className="total-amount">{getTotal()} €</div>
                </div>
            )}
            {showLoading(data.loading)}
            {showSuccess(data.success)}
            {showError(data.error)}
            {showCheckout()}
        </div>
    );
};

export default Checkout;
