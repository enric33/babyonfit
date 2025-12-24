import React, { useState } from "react";
import { Redirect } from "react-router-dom";
import Layout from "../core/Layout";
import { signin, authenticate, isAuthenticated } from "../auth";
import { getUserCart } from "../core/apiCore";

const Signin = () => {
    const [values, setValues] = useState({
        email: "",
        password: "",
        error: "",
        loading: false,
        redirectToReferrer: false
    });

    const { email, password, loading, error, redirectToReferrer } = values;
    const auth = isAuthenticated();
    const user = auth ? auth.user : null;

    const handleChange = name => event => {
        setValues({ ...values, error: false, [name]: event.target.value });
    };

    const clickSubmit = event => {
        event.preventDefault();
        setValues({ ...values, error: false, loading: true });
        signin({ email, password }).then(data => {
            console.log('Signin response:', data);
            if (data && data.error) {
                setValues({ ...values, error: data.error, loading: false });
            } else if (data && data.token && data.user) {
                authenticate(data, () => {
                    // Cargar el carrito del usuario desde el backend
                    const userId = data.user._id;
                    const token = data.token;
                    getUserCart(userId, token).then(cartData => {
                        if (cartData && !cartData.error && Array.isArray(cartData) && cartData.length > 0) {
                            // Restaurar el carrito del usuario en localStorage
                            localStorage.setItem('cart', JSON.stringify(cartData));
                        }
                        setValues({
                            ...values,
                            redirectToReferrer: true
                        });
                    }).catch(err => {
                        console.error('Error loading user cart:', err);
                        setValues({
                            ...values,
                            redirectToReferrer: true
                        });
                    });
                });
            } else {
                setValues({ ...values, error: 'Respuesta inválida del servidor', loading: false });
            }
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

    const redirectUser = () => {
        if (redirectToReferrer) {
            if (user && user.role === 1) {
                return <Redirect to="/admin/dashboard" />;
            } else {
                return <Redirect to="/user/dashboard" />;
            }
        }
        if (isAuthenticated()) {
            return <Redirect to="/" />;
        }
    };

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
                {redirectUser()}
            </div>
        </Layout>
    );
};

export default Signin;
