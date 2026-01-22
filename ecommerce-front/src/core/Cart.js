import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from './Layout';
import { getCart, syncCartProducts } from './cartHelpers';
import Card from './Card';
import Checkout from './Checkout';

const Cart = () => {
    const [items, setItems] = useState([]);
    const [run, setRun] = useState(false);
    const [syncing, setSyncing] = useState(false);

    useEffect(() => {
        // Sincronizar productos del carrito con el backend al cargar
        const loadCart = async () => {
            setSyncing(true);
            try {
                const syncedCart = await syncCartProducts();
                setItems(syncedCart);
            } catch (error) {
                console.error('Error al cargar el carrito:', error);
                // En caso de error, usar el carrito del localStorage
                setItems(getCart());
            } finally {
                setSyncing(false);
            }
        };
        
        loadCart();
    }, [run]);

    const showItems = items => {
        return (
            <div>
                <h2>Tu carrito tiene {`${items.length}`} {items.length === 1 ? 'producto' : 'productos'}</h2>

                {items.map((product) => (
                    <Card
                        key={product._id}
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
            {syncing && (
                <div className="alert alert-info text-center">
                    <span className="spinner-border spinner-border-sm mr-2" role="status" aria-hidden="true"></span>
                    Actualizando información de productos...
                </div>
            )}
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
                ) : !syncing ? (
                    <div className="col-12 cart-summary-col cart-empty-center">
                        {noItemsMessage()}
                    </div>
                ) : null}
            </div>
        </Layout>
    );
};

export default Cart;
