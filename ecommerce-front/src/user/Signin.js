import React, { useState, useEffect } from "react";
import { withRouter } from "react-router-dom";
import Layout from "../core/Layout";
import { signin, authenticate, isAuthenticated } from "../auth";
import { getUserCart } from "../core/apiCore";

const ERRORES_ES = {
    'Email and password are required': 'El correo y la contraseña son obligatorios',
    'Email and password dont match': 'El correo y la contraseña no coinciden',
    'User with that email does not exist. Please signup': 'No existe un usuario con ese correo. Regístrate primero',
    'Email is taken': 'Ese correo ya está registrado',
    'Access denied': 'Acceso denegado',
    'Admin resourse! Access denied': 'Recurso de administrador. Acceso denegado'
};

const mensajeError = (msg) => (typeof msg === 'string' && ERRORES_ES[msg]) ? ERRORES_ES[msg] : msg;

const Signin = ({ history }) => {
    const [values, setValues] = useState({
        email: "",
        password: "",
        error: "",
        loading: false,
        redirectToReferrer: false
    });

    const { email, password, loading, error, redirectToReferrer } = values;
    let auth = false;
    let user = null;
    try {
        auth = isAuthenticated();
        user = auth ? auth.user : null;
    } catch (_) {
        auth = false;
        user = null;
    }

    const handleChange = name => event => {
        setValues({ ...values, error: "", [name]: event.target.value });
    };

    const clickSubmit = event => {
        event.preventDefault();
        setValues({ ...values, error: "", loading: true });
        signin({ email, password }).then(data => {
            if (data && data.error) {
                setValues({ ...values, error: mensajeError(data.error), loading: false });
                return;
            }
            if (!data || !data.token || !data.user) {
                setValues({ ...values, error: 'Respuesta inválida del servidor', loading: false });
                return;
            }
            const onStorageError = () => {
                setValues({ ...values, error: 'No se pudo guardar la sesión. Prueba en modo normal o libera espacio.', loading: false });
            };
            authenticate(data, () => {
                const userId = data.user._id;
                const token = data.token;
                getUserCart(userId, token).then(cartData => {
                    if (cartData && !cartData.error && Array.isArray(cartData) && cartData.length > 0) {
                        try {
                            localStorage.setItem('cart', JSON.stringify(cartData));
                        } catch (_) {}
                    }
                    // No actualizar estado, solo hacer redirect después de que React termine de renderizar
                    requestAnimationFrame(() => {
                        setTimeout(() => {
                            const auth = isAuthenticated();
                            if (auth && auth.user) {
                                if (auth.user.role === 1) {
                                    history.push('/admin/dashboard');
                                } else {
                                    history.push('/user/dashboard');
                                }
                            } else {
                                history.push('/');
                            }
                        }, 0);
                    });
                }).catch(() => {
                    // No actualizar estado, solo hacer redirect después de que React termine de renderizar
                    requestAnimationFrame(() => {
                        setTimeout(() => {
                            const auth = isAuthenticated();
                            if (auth && auth.user) {
                                if (auth.user.role === 1) {
                                    history.push('/admin/dashboard');
                                } else {
                                    history.push('/user/dashboard');
                                }
                            } else {
                                history.push('/');
                            }
                        }, 0);
                    });
                });
            }, onStorageError);
        }).catch(() => {
            setValues({ ...values, error: 'Error inesperado. Intenta de nuevo.', loading: false });
        });
    };

    const signUpForm = () => (
        <div className="signin-form-container">
            <form className="signin-form">
                <div className="form-group">
                    <label className="signin-label">
                        Correo electrónico
                    </label>
                    <input
                        onChange={handleChange("email")}
                        type="email"
                        className="form-control signin-input"
                        value={email}
                        placeholder="tu@email.com"
                    />
                </div>

                <div className="form-group">
                    <label className="signin-label">
                        Contraseña
                    </label>
                    <input
                        onChange={handleChange("password")}
                        type="password"
                        className="form-control signin-input"
                        value={password}
                        placeholder="Tu contraseña"
                    />
                </div>
                <button 
                    onClick={clickSubmit} 
                    className="btn btn-primary signin-submit-btn"
                    disabled={loading}
                >
                    {loading ? (
                        <>
                            <span className="spinner-border spinner-border-sm mr-2" role="status" aria-hidden="true"></span>
                            Iniciando sesión...
                        </>
                    ) : (
                        '✨ Iniciar sesión'
                    )}
                </button>
            </form>
        </div>
    );

    const showError = () => (
        <div
            className="alert alert-danger signin-error"
            style={{ display: error ? "" : "none" }}
        >
            {error}
        </div>
    );

    const showLoading = () =>
        loading && (
            <div className="alert alert-info signin-loading">
                <p>Cargando...</p>
            </div>
        );

    // Redirect si ya está autenticado
    useEffect(() => {
        try {
            const auth = isAuthenticated();
            if (auth && auth.user) {
                if (auth.user.role === 1) {
                    history.push('/admin/dashboard');
                } else {
                    history.push('/user/dashboard');
                }
            }
        } catch (e) {
            // Si hay error al verificar autenticación, no redirigir
            console.error('Error checking authentication:', e);
        }
    }, [history]);

    return (
        <Layout
            title="Inicia sesión"
            description="Ingresa para continuar con tus compras"
            className="container-fluid"
        >
            <div className="signin-page-wrapper">
                {showLoading()}
                {showError()}
                {signUpForm()}
            </div>
        </Layout>
    );
};

export default withRouter(Signin);
