import React, { useState, useEffect } from "react";
import Layout from "../core/Layout";
import { isAuthenticated } from "../auth";
import { Link } from "react-router-dom";
import { getProducts, deleteProduct } from "./apiAdmin";

const ManageProducts = () => {
    const [products, setProducts] = useState([]);

    const auth = isAuthenticated();
    const user = auth && auth.user ? auth.user : null;
    const token = auth && auth.token ? auth.token : '';

    const loadProducts = () => {
        if (!token) return;
        console.log('[ManageProducts] loadProducts llamando API...');
        getProducts().then(data => {
            if (data.error) {
                console.error('[ManageProducts] loadProducts error', data.error);
            } else {
                const list = Array.isArray(data) ? data : [];
                console.log('[ManageProducts] loadProducts OK,', list.length, 'productos');
                setProducts(list);
            }
        });
    };

    const destroy = productId => {
        if (!user || !token) return;
        deleteProduct(productId, user._id, token).then(data => {
            if (data.error) {
                console.log(data.error);
            } else {
                loadProducts();
            }
        });
    };

    useEffect(() => {
        if (token) {
            loadProducts();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Validación defensiva: si no hay autenticación, mostrar mensaje
    if (!auth || !auth.user || !auth.token) {
        return (
            <Layout
                title="Administrar productos"
                description="Por favor inicia sesión"
                className="container-fluid"
            />
        );
    }

    return (
        <Layout
            title="Administrar productos"
            description="Gestiona todos los productos de la tienda"
            className="container-fluid"
        >
            <div className="mb-3" style={{ marginLeft: '-15px', marginRight: '-15px', paddingLeft: '15px' }}>
                <Link to="/admin/dashboard" className="btn btn-outline-primary">← Volver</Link>
            </div>
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-header">
                            <h3 className="mb-0">Total de productos: {products.length}</h3>
                        </div>
                        <div className="card-body">
                            {products.length === 0 ? (
                                <p className="text-center text-muted">No hay productos disponibles</p>
                            ) : (
                                <ul className="list-group">
                                    {products.map((p, i) => (
                                        <li
                                            key={i}
                                            className="list-group-item manage-product-item"
                                        >
                                            <div className="manage-product-content">
                                                <div className="manage-product-info">
                                                    <strong className="manage-product-name">{p.name}</strong>
                                                    <span className="manage-product-price">{p.price} €</span>
                                                </div>
                                                <div className="manage-product-actions">
                                                    <Link 
                                                        to={`/admin/product/update/${p._id}`}
                                                        className="btn btn-outline-primary manage-product-btn"
                                                    >
                                                        <span className="btn-text-full">Actualizar producto</span>
                                                        <span className="btn-text-short">Actualizar</span>
                                                    </Link>
                                                    <button
                                                        onClick={() => {
                                                            if (window.confirm(`¿Estás seguro de que quieres eliminar "${p.name}"?`)) {
                                                                destroy(p._id);
                                                            }
                                                        }}
                                                        className="btn btn-outline-danger manage-product-btn"
                                                    >
                                                        Eliminar
                                                    </button>
                                                </div>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default ManageProducts;
