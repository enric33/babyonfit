import React, { useState, useEffect } from "react";
import Layout from "../core/Layout";
import { isAuthenticated } from "../auth";
import { Link } from "react-router-dom";
import { listOrders, getStatusValues, updateOrderStatus } from "./apiAdmin";
import moment from "moment";
import "moment/locale/es";

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [statusValues, setStatusValues] = useState([]);

    const { user, token } = isAuthenticated();

    const loadOrders = () => {
        listOrders(user._id, token).then(data => {
            if (data.error) {
                console.log(data.error);
            } else {
                setOrders(data);
            }
        });
    };

    const loadStatusValues = () => {
        getStatusValues(user._id, token).then(data => {
            if (data.error) {
                console.log(data.error);
            } else {
                setStatusValues(data);
            }
        });
    };

    useEffect(() => {
        moment.locale("es");
        loadOrders();
        loadStatusValues();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const showOrdersLength = () => {
        if (orders.length > 0) {
            return (
                <h1 className="text-danger display-2">
                    Total de pedidos: {orders.length}
                </h1>
            );
        } else {
            return <h1 className="text-danger">No hay pedidos</h1>;
        }
    };

    const showInput = (key, value) => (
        <div className="input-group mb-2 mr-sm-2 order-input-group">
            <div className="input-group-prepend">
                <div className="input-group-text order-input-label">{key}</div>
            </div>
            <input
                type="text"
                value={value}
                className="form-control order-input-value"
                readOnly
            />
        </div>
    );

    const handleStatusChange = (e, orderId) => {
        updateOrderStatus(user._id, token, orderId, e.target.value).then(
            data => {
                if (data.error) {
                    console.log("Status update failed");
                } else {
                    loadOrders();
                }
            }
        );
    };

    // Función para traducir estados del inglés al español
    const translateStatus = (status) => {
        const statusMap = {
            'Not processed': 'No procesado',
            'Processing': 'Procesando',
            'Shipped': 'Enviado',
            'Delivered': 'Entregado',
            'Cancelled': 'Cancelado'
        };
        return statusMap[status] || status;
    };

    const showStatus = o => (
        <div className="form-group status-update-group">
            <h3 className="current-status">Estado: <span className="status-value">{translateStatus(o.status)}</span></h3>
            <label className="status-select-label">Actualizar estado:</label>
            <select
                className="form-control status-select"
                onChange={e => handleStatusChange(e, o._id)}
            >
                <option value="">Seleccionar nuevo estado</option>
                {statusValues.map((status, index) => (
                    <option key={index} value={status}>
                        {translateStatus(status)}
                    </option>
                ))}
            </select>
        </div>
    );

    return (
        <Layout
            title="Pedidos"
            description={`Hola ${
                user.name
            }, puedes gestionar todos los pedidos aquí`}
            className="container-fluid"
        >
            <div className="mb-3" style={{ marginLeft: '-15px', marginRight: '-15px', paddingLeft: '15px' }}>
                <Link to="/admin/dashboard" className="btn btn-outline-secondary">← Volver</Link>
            </div>
            <div className="row">
                <div className="col-md-8 offset-md-2">
                    {showOrdersLength()}

                    {orders.map((o, oIndex) => {
                        return (
                            <div
                                className="mt-5"
                                key={oIndex}
                                style={{ borderBottom: "5px solid indigo" }}
                            >
                                <h2 className="mb-5 order-id-header">
                                    <span className="bg-primary order-id-text">
                                        ID de pedido: <span className="order-id-value">{o._id}</span>
                                    </span>
                                </h2>

                                <ul className="list-group mb-2">
                                    <li className="list-group-item">
                                        {showStatus(o)}
                                    </li>
                                    <li className="list-group-item">
                                        <span className="order-label">ID de transacción: </span>
                                        <span className="order-id-value">{o.transaction_id}</span>
                                    </li>
                                    <li className="list-group-item">
                                        Importe: {o.amount} €
                                    </li>
                                    <li className="list-group-item">
                                        Pedido por: {o.user.name}
                                    </li>
                                    <li className="list-group-item">
                                        Pedido el:{" "}
                                        {moment(o.createdAt).fromNow()}
                                    </li>
                                           <li className="list-group-item">
                                               Nombre completo: {o.fullName || o.address || 'No proporcionado'}
                                           </li>
                                           <li className="list-group-item">
                                               Teléfono de contacto: {o.phone || 'No proporcionado'}
                                           </li>
                                </ul>

                                <h3 className="mt-4 mb-4 font-italic">
                                    Total de productos en el pedido:{" "}
                                    {o.products.length}
                                </h3>

                                {o.products.map((p, pIndex) => (
                                    <div
                                        className="mb-4"
                                        key={pIndex}
                                        style={{
                                            padding: "20px",
                                            border: "1px solid indigo"
                                        }}
                                    >
                                        {showInput("Nombre del producto", p.name)}
                                        {showInput("Precio del producto", p.price)}
                                        {showInput("Cantidad", p.count)}
                                        {showInput("ID del producto", p._id)}
                                    </div>
                                ))}
                            </div>
                        );
                    })}
                </div>
            </div>
        </Layout>
    );
};

export default Orders;
