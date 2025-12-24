import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from './Layout';
import { getCart } from './cartHelpers';
import Card from './Card';
import Checkout from './Checkout';

const Cart = () => {
    const [items, setItems] = useState([]);
    const [run, setRun] = useState(false);

    useEffect(() => {
        setItems(getCart());
    }, [run]);

    const showItems = items => {
        return (
            <div>
                <h2>Tu carrito tiene {`${items.length}`} {items.length === 1 ? 'producto' : 'productos'}</h2>

                {items.map((product, i) => (
                    <Card
                        key={i}
                        product={product}
                        showAddToCartButton={false}
                        cartUpdate={true}
                        showRemoveProductButton={true}
                        setRun={setRun}
                        run={run}
                    />
                ))}
            </div>
        );
    };

    const noItemsMessage = () => (
        <div className="empty-cart-message">
            <h2 className="empty-cart-title">Tu carrito está vacío</h2>
            <Link to="/shop">
                <button className="btn btn-primary empty-cart-button">
                    🛍️ Seguir comprando
                </button>
            </Link>
        </div>
    );

    const getTotal = () => {
        const total = items.reduce((currentValue, nextValue) => {
            return currentValue + nextValue.count * nextValue.price;
        }, 0);
        return total;
    };

    const total = getTotal();
    const showSummaryTitle = total > 0;

    return (
        <Layout
            title="Carrito de compras"
            description="Gestiona tus artículos: agrega, quita o finaliza tu compra."
            className="container-fluid"
        >
            <div className="row cart-row">
                {items.length > 0 ? (
                    <>
                        <div className="col-12 col-lg-6 cart-items-col mb-4 mb-lg-0">
                            {showItems(items)}
                        </div>
                        <div className="col-12 col-lg-6 cart-summary-col">
                            {showSummaryTitle && <h2 className="mb-3">Resumen del carrito</h2>}
                            <Checkout products={items} setRun={setRun} run={run} />
                        </div>
                    </>
                ) : (
                    <div className="col-12 cart-summary-col cart-empty-center">
                        {noItemsMessage()}
                        {showSummaryTitle && <h2 className="mb-3">Resumen del carrito</h2>}
                        <Checkout products={items} setRun={setRun} run={run} />
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default Cart;
