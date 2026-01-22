import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../core/Layout';
import { signup } from '../auth';

const Signup = () => {
    const [values, setValues] = useState({
        name: '',
        email: '',
        password: '',
        passwordConfirmation: '',
        error: '',
        success: false
    });

    const { name, email, password, passwordConfirmation, success, error } = values;

    const handleChange = name => event => {
        setValues({ ...values, error: '', [name]: event.target.value });
    };

    const mensajeError = (msg) => {
        const map = { 'Email is taken': 'Ese correo ya está registrado' };
        return (typeof msg === 'string' && map[msg]) ? map[msg] : msg;
    };

    const clickSubmit = event => {
        event.preventDefault();

        if (password !== passwordConfirmation) {
            setValues({ ...values, error: 'Las contraseñas no coinciden', success: false });
            return;
        }
        if (!password || password.length < 6) {
            setValues({ ...values, error: 'La contraseña debe tener al menos 6 caracteres', success: false });
            return;
        }
        setValues({ ...values, error: '' });
        signup({ name, email, password }).then(data => {
            if (data && data.error) {
                setValues({ ...values, error: mensajeError(data.error), success: false });
                return;
            }
            if (data) {
                setValues({
                    ...values,
                    name: '',
                    email: '',
                    password: '',
                    passwordConfirmation: '',
                    error: '',
                    success: true
                });
            }
        }).catch(() => {
            setValues({ ...values, error: 'Error al crear la cuenta. Intenta de nuevo.', success: false });
        });
    };

    const signUpForm = () => (
        <div className="signin-form-container">
            <form className="signin-form">
                <div className="form-group">
                    <label className="signin-label">
                        Nombre
                    </label>
                    <input 
                        onChange={handleChange('name')} 
                        type="text" 
                        className="form-control signin-input" 
                        value={name}
                        placeholder="Tu nombre completo"
                    />
                </div>

                <div className="form-group">
                    <label className="signin-label">
                        Correo electrónico
                    </label>
                    <input 
                        onChange={handleChange('email')} 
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
                        onChange={handleChange('password')} 
                        type="password" 
                        className="form-control signin-input" 
                        value={password}
                        placeholder="Tu contraseña (mínimo 6 caracteres)"
                    />
                </div>

                <div className="form-group">
                    <label className="signin-label">
                        Repetir contraseña
                    </label>
                    <input 
                        onChange={handleChange('passwordConfirmation')} 
                        type="password" 
                        className="form-control signin-input" 
                        value={passwordConfirmation}
                        placeholder="Repite tu contraseña"
                    />
                </div>
                <button 
                    onClick={clickSubmit} 
                    className="btn btn-primary signin-submit-btn"
                >
                    ✨ Crear cuenta
                </button>
            </form>
        </div>
    );

    const showError = () => (
        <div 
            className="alert alert-danger signin-error" 
            style={{ display: error ? '' : 'none' }}
        >
            {error}
        </div>
    );

    const showSuccess = () => (
        <div 
            className="alert alert-info signin-success" 
            style={{ display: success ? '' : 'none' }}
        >
            Tu cuenta ha sido creada. Por favor <Link to="/signin">inicia sesión</Link>
        </div>
    );

    return (
        <Layout
            title="Crea tu cuenta"
            description="Regístrate para empezar a comprar"
            className="container-fluid"
        >
            <div className="signin-page-wrapper">
                {showSuccess()}
                {showError()}
                {signUpForm()}
            </div>
        </Layout>
    );
};

export default Signup;
