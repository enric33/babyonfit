import React, { useState, useEffect, useRef } from 'react';
import { getProducts, getBraintreeClientToken, processPayment, createOrder } from './apiCore';
import { emptyCart } from './cartHelpers';
import Card from './Card';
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
    const isInitializingRef = useRef(false);
    const isMountedRef = useRef(true);

    useEffect(() => {
        // Marcar que el componente está montado
        isMountedRef.current = true;
        
        return () => {
            // Marcar que el componente se está desmontando
            isMountedRef.current = false;
        };
    }, []);

    useEffect(() => {
        if (!data.clientToken || !dropInRef.current || products.length === 0) {
            return;
        }

        // Evitar múltiples inicializaciones simultáneas
        if (isInitializingRef.current) {
            return;
        }

        const cleanup = async () => {
            if (instanceRef.current) {
                try {
                    // Verificar que la instancia no esté ya destruida
                    if (instanceRef.current && typeof instanceRef.current.teardown === 'function') {
                        await instanceRef.current.teardown();
                    }
                } catch (err) {
                    // Ignorar todos los errores de teardown
                    // (incluyendo METHOD_CALLED_AFTER_TEARDOWN)
                }
                instanceRef.current = null;
            }
            if (dropInRef.current) {
                dropInRef.current.innerHTML = '';
            }
        };

        const initializeDropin = async () => {
            isInitializingRef.current = true;
            
            try {
                await cleanup();
                
                // Verificar que el componente sigue montado y el contenedor existe
                if (!isMountedRef.current || !dropInRef.current || !data.clientToken) {
                    isInitializingRef.current = false;
                    return;
                }
                
                // Crear dropin solo con tarjetas de crédito (PayPal deshabilitado)
                dropin.create({
                    authorization: data.clientToken,
                    container: dropInRef.current,
                    card: {
                        cardholderName: {
                            required: false
                        }
                    }
                }, (createErr, dropinInstance) => {
                    // Verificar que el componente sigue montado
                    if (!isMountedRef.current) {
                        // Si el componente se desmontó, limpiar la instancia
                        if (dropinInstance && typeof dropinInstance.teardown === 'function') {
                            dropinInstance.teardown().catch(() => {});
                        }
                        isInitializingRef.current = false;
                        return;
                    }

                    if (createErr) {
                        console.error('Error creating dropin:', createErr);
                        setData(prev => ({ ...prev, error: 'Error cargando las opciones de pago. Actualiza la página.' }));
                        isInitializingRef.current = false;
                        return;
                    }

                    instanceRef.current = dropinInstance;
                    setData(prev => ({ ...prev, instance: dropinInstance, error: '' }));
                    isInitializingRef.current = false;
                });
            } catch (err) {
                console.error('Error initializing dropin:', err);
                isInitializingRef.current = false;
            }
        };

        initializeDropin();

        return () => {
            isInitializingRef.current = false;
            if (instanceRef.current) {
                try {
                    if (typeof instanceRef.current.teardown === 'function') {
                        instanceRef.current.teardown().catch(() => {
                            // Ignorar todos los errores de teardown
                        });
                    }
                } catch (err) {
                    // Ignorar errores
                }
                instanceRef.current = null;
            }
            if (dropInRef.current) {
                dropInRef.current.innerHTML = '';
            }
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
        const instance = instanceRef.current;
        
        // Verificar que la instancia existe
        if (!instance) {
            setData(prev => ({ ...prev, loading: false, error: 'El método de pago no se ha inicializado. Por favor, recarga la página.' }));
            return;
        }

        // Verificar que la instancia no está destruida
        if (typeof instance.requestPaymentMethod !== 'function') {
            setData(prev => ({ ...prev, loading: false, error: 'El método de pago no está disponible. Por favor, recarga la página.' }));
            return;
        }

        let nonce;
        let getNonce = instance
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
