import React, { useState, useEffect } from "react";
import Layout from "./Layout";
import Card from "./Card";
import { getProducts } from "./apiCore";

const Shop = () => {
    const [error, setError] = useState(false);
    const [limit] = useState(6);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    const loadAllProducts = () => {
        setLoading(true);
        getProducts('createdAt').then(data => {
            if (data.error) {
                setError(data.error);
            } else {
                setProducts(data);
            }
            setLoading(false);
        });
    };

    useEffect(() => {
        loadAllProducts();
    }, []);

    const showLoading = () => loading && (
        <div className="text-center">
            <h2>Cargando productos...</h2>
        </div>
    );

    return (
        <Layout
            title="Tienda"
            description="Explora todos nuestros productos"
            className="container-fluid"
        >
            <div className="row">
                <div className="col-12">
                    <h2 className="mb-4">Productos</h2>
                    {showLoading()}
                    <div className="row">
                        {products.map((product, i) => (
                            <div key={i} className="col-12 col-sm-6 col-lg-3 mb-3">
                                <Card product={product} />
                            </div>
                        ))}
                    </div>
                    {error && (
                        <div className="alert alert-danger">
                            {error}
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default Shop;
