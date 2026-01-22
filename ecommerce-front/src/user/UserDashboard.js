import React, { useState, useEffect } from "react";
import Layout from "../core/Layout";
import { isAuthenticated } from "../auth";
import { Link } from "react-router-dom";
import { getPurchaseHistory } from "./apiUser";
import moment from "moment";

const Dashboard = () => {
    const [history, setHistory] = useState([]);

    const auth = isAuthenticated();
    const user = auth && auth.user ? auth.user : null;
    const _id = user ? user._id : null;
    const name = user ? user.name : '';
    const email = user ? user.email : '';
    const role = user ? user.role : 0;
    const token = auth && auth.token ? auth.token : '';

    const init = (userId, token) => {
        if (!userId || !token) return;
        getPurchaseHistory(userId, token).then(data => {
            if (data && data.error) {
                console.log(data.error);
            } else if (data) {
                setHistory(data);
            }
        });
    };

    useEffect(() => {
        if (_id && token) {
            init(_id, token);
        }
    }, [_id, token]);

    const userLinks = () => {
        // Validación defensiva: verificar que _id existe antes de usarlo
        const profileLink = _id ? `/profile/${_id}` : '/profile';
        
        return (
            <div className="card">
                <h4 className="card-header">Enlaces rápidos</h4>
                <ul className="list-group">
                    <li className="list-group-item">
                        <Link className="nav-link" to="/cart">
                            Mi carrito
                        </Link>
                    </li>
                    <li className="list-group-item">
                        <Link className="nav-link" to={profileLink}>
                            Actualizar perfil
                        </Link>
                    </li>
                </ul>
            </div>
        );
    };

    const userInfo = () => {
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

    const purchaseHistory = history => {
        // Validación defensiva: si no hay historial o está vacío
        if (!history || !Array.isArray(history) || history.length === 0) {
            return (
                <div className="card mb-5">
                    <h3 className="card-header">Historial de compras</h3>
                    <ul className="list-group">
                        <li className="list-group-item">
                            <p className="text-muted">No tienes compras realizadas aún.</p>
                        </li>
                    </ul>
                </div>
            );
        }
        
        return (
            <div className="card mb-5">
                <h3 className="card-header">Historial de compras</h3>
                <ul className="list-group">
                    <li className="list-group-item">
                        {history.map((h, i) => {
                            // Validación defensiva: verificar que h y h.products existan
                            if (!h || !h.products || !Array.isArray(h.products)) {
                                return null;
                            }
                            return (
                                <div key={i}>
                                    <hr />
                                    {h.products.map((p, pIndex) => {
                                        if (!p) return null;
                                        return (
                                            <div key={pIndex}>
                                                <h6>Producto: {p.name || 'Sin nombre'}</h6>
                                                <h6>
                                                    Precio: {p.price || 0} €
                                                </h6>
                                                <h6>
                                                    Fecha de compra:{" "}
                                                    {p.createdAt ? moment(p.createdAt).fromNow() : 'Fecha no disponible'}
                                                </h6>
                                            </div>
                                        );
                                    })}
                                </div>
                            );
                        })}
                    </li>
                </ul>
            </div>
        );
    };

    return (
        <Layout
            title="Panel"
            description={`Hola ${name || 'Usuario'}!`}
            className="container-fluid"
        >
            <div className="row">
                <div className="col-12 col-lg-3 mb-4 mb-lg-0">{userLinks()}</div>
                <div className="col-12 col-lg-9">
                    {userInfo()}
                    {purchaseHistory(history)}
                </div>
            </div>
        </Layout>
    );
};

export default Dashboard;
