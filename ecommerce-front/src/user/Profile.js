import React, { useState, useEffect } from 'react';
import Layout from '../core/Layout';
import { isAuthenticated } from '../auth';
import { Redirect, Link } from 'react-router-dom';
import { read, update, updateUser } from './apiUser';

const Profile = ({ match }) => {
    const [values, setValues] = useState({
        name: '',
        email: '',
        password: '',
        error: false,
        success: false
    });

    const { token } = isAuthenticated();
    const { name, email, password, error, success } = values;

    const init = userId => {
        // console.log(userId);
        read(userId, token).then(data => {
            if (data && data.error) {
                setValues({ ...values, error: true });
            } else if (data) {
                setValues({ ...values, name: data.name, email: data.email });
            }
        });
    };

    useEffect(() => {
        init(match.params.userId);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleChange = name => e => {
        setValues({ ...values, error: false, [name]: e.target.value });
    };

    const clickSubmit = e => {
        e.preventDefault();
        update(match.params.userId, token, { name, email, password }).then(data => {
            if (data && data.error) {
                // console.log(data.error);
                alert(data.error);
            } else if (data) {
                updateUser(data, () => {
                    setValues({
                        ...values,
                        name: data.name,
                        email: data.email,
                        success: true
                    });
                });
            }
        });
    };

    const redirectUser = success => {
        if (success) {
            return <Redirect to="/user/dashboard" />;
        }
    };

    const profileUpdate = (name, email, password) => (
        <div className="signin-form-container">
            <form className="signin-form">
                <div className="form-group">
                    <label className="signin-label">
                        Nombre
                    </label>
                    <input 
                        type="text" 
                        onChange={handleChange('name')} 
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
                        type="email" 
                        onChange={handleChange('email')} 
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
                        type="password" 
                        onChange={handleChange('password')} 
                        className="form-control signin-input" 
                        value={password}
                        placeholder="Deja en blanco si no quieres cambiar la contraseña"
                    />
                </div>

                <button 
                    onClick={clickSubmit} 
                    className="btn btn-primary signin-submit-btn"
                >
                    ✨ Actualizar datos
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
            Perfil actualizado correctamente
        </div>
    );

    return (
        <Layout 
            title="Actualizar perfil" 
            description="Actualiza tu información personal" 
            className="container-fluid"
        >
            <div className="mb-3" style={{ marginLeft: '-15px', marginRight: '-15px', paddingLeft: '15px' }}>
                <Link to="/user/dashboard" className="btn btn-primary">← Volver</Link>
            </div>
            <div className="signin-page-wrapper">
                {showSuccess()}
                {showError()}
                {profileUpdate(name, email, password)}
                {redirectUser(success)}
            </div>
        </Layout>
    );
};

export default Profile;
