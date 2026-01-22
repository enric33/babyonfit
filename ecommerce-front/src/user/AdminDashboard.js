import React from "react";
import Layout from "../core/Layout";
import { isAuthenticated } from "../auth";
import { Link } from "react-router-dom";

const AdminDashboard = () => {
    const auth = isAuthenticated();
    
    // Validación defensiva: si no hay autenticación, mostrar mensaje
    if (!auth || !auth.user) {
        return (
            <Layout
                title="Panel"
                description="Por favor inicia sesión"
                className="container-fluid"
            />
        );
    }
    
    const { name, email, role } = auth.user;

    const adminLinks = () => {
        return (
            <div className="card">
                <h4 className="card-header">Acciones de administrador</h4>
                <ul className="list-group">
                    <li className="list-group-item">
                        <Link className="nav-link" to="/create/product">
                            Crear producto
                        </Link>
                    </li>
                    <li className="list-group-item">
                        <Link className="nav-link" to="/admin/orders">
                            Ver pedidos
                        </Link>
                    </li>
                    <li className="list-group-item">
                        <Link className="nav-link" to="/admin/products">
                            Administrar productos
                        </Link>
                    </li>
                </ul>
            </div>
        );
    };

    const adminInfo = () => {
        return (
            <div className="card mb-5">
                <h3 className="card-header">Información del usuario</h3>
                <ul className="list-group">
                    <li className="list-group-item">{name}</li>
                    <li className="list-group-item">{email}</li>
                    <li className="list-group-item">
                        {role === 1 ? "Admin" : "Usuario registrado"}
                    </li>
                </ul>
            </div>
        );
    };

    return (
        <Layout
            title="Panel"
            description={`Hola ${name}!`}
            className="container-fluid"
        >
            <div className="row">
                <div className="col-12 col-lg-3 mb-4 mb-lg-0">{adminLinks()}</div>
                <div className="col-12 col-lg-9">{adminInfo()}</div>
            </div>
        </Layout>
    );
};

export default AdminDashboard;
