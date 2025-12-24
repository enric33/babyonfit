import React, { useState, useEffect } from "react";
import Layout from "../core/Layout";
import { isAuthenticated } from "../auth";
import { Link } from "react-router-dom";
import { getPurchaseHistory } from "./apiUser";
import moment from "moment";

const Dashboard = () => {
    const [history, setHistory] = useState([]);

    const auth = isAuthenticated();
    const user = auth && auth.user ? auth.user : {};
    const { _id, name, email, role } = user;
    const token = auth ? auth.token : '';

    const init = (userId, token) => {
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
                        <Link className="nav-link" to={`/profile/${_id}`}>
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
        return (
            <div className="card mb-5">
                <h3 className="card-header">Historial de compras</h3>
                <ul className="list-group">
                    <li className="list-group-item">
                        {history.map((h, i) => {
                            return (
                                <div>
                                    <hr />
                                    {h.products.map((p, i) => {
                                        return (
                                            <div key={i}>
                                                <h6>Producto: {p.name}</h6>
                                                <h6>
                                                    Precio: {p.price} €
                                                </h6>
                                                <h6>
                                                    Fecha de compra:{" "}
                                                    {moment(
                                                        p.createdAt
                                                    ).fromNow()}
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

    if (!auth || !auth.user) {
        return <Layout title="Panel" description="Por favor inicia sesión" />;
    }

    return (
        <Layout
            title="Panel"
            description={`Hola ${name}!`}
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
