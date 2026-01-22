import React, { useState, useEffect } from 'react';
import { Redirect } from 'react-router-dom';
import ShowImage from './ShowImage';
import { addItem, updateItem, removeItem } from './cartHelpers';

const Card = ({
  product,
  showAddToCartButton = true,
  cartUpdate = false,
  showRemoveProductButton = false,
  setRun = f => f,
  run = undefined
  // changeCartSize
}) => {
  const [redirect, setRedirect] = useState(false);
  // Usar valor por defecto de 1 si product.count es undefined (productos en la tienda)
  const initialCount = product.count || 1;
  const [count, setCount] = useState(initialCount);
  const [inputValue, setInputValue] = useState(initialCount.toString());
  
  // Sincronizar inputValue cuando cambie product.count o el producto completo
  useEffect(() => {
    const newCount = product.count || 1;
    setCount(newCount);
    setInputValue(newCount.toString());
  }, [product.count, product._id]);

  const addToCart = () => {
    // console.log('added');
    addItem(product, setRedirect(true));
  };

  const shouldRedirect = redirect => {
    if (redirect) {
      return <Redirect to="/cart" />;
    }
  };

  const showAddToCartBtn = showAddToCartButton => {
    return (
      showAddToCartButton && (
        <button onClick={addToCart} className="btn btn-outline-warning mt-2 mb-2 card-btn-1  ">
          Añadir al carrito
        </button>
      )
    );
  };

  const showStock = quantity => {
    return quantity > 0 ? (
      <span className="badge badge-primary badge-pill">En stock</span>
    ) : (
      <span className="badge badge-primary badge-pill">Agotado</span>
    );
  };

  const handleChange = productId => event => {
    const value = event.target.value;
    // Permitir que el campo esté vacío temporalmente
    setInputValue(value);
    
    // Si el campo está vacío, no actualizar el carrito todavía
    if (value === '' || value === null || value === undefined) {
      return;
    }
    
    const numValue = parseInt(value, 10);
    // Solo actualizar si es un número válido y mayor o igual a 1
    if (!isNaN(numValue) && numValue >= 1) {
      setCount(numValue);
      updateItem(productId, numValue);
      setRun(!run); // run useEffect in parent Cart
    }
  };

  const handleBlur = productId => event => {
    const value = event.target.value;
    const numValue = parseInt(value, 10);
    
    // Si el campo está vacío o no es válido, restaurar el último valor válido
    if (value === '' || isNaN(numValue) || numValue < 1) {
      setInputValue(count.toString());
      if (count >= 1) {
        updateItem(productId, count);
        setRun(!run);
      }
    } else {
      // Asegurar que el valor está actualizado
      setCount(numValue);
      updateItem(productId, numValue);
      setRun(!run);
    }
  };

  const showCartUpdateOptions = cartUpdate => {
    return (
      cartUpdate && (
        <div>
          <div className="input-group mb-3 quantity-control">
            <div className="input-group-prepend">
              <span className="input-group-text">Ajustar cantidad</span>
            </div>
            <input 
              type="number" 
              className="form-control" 
              value={inputValue} 
              onChange={handleChange(product._id)}
              onBlur={handleBlur(product._id)}
              min="1"
            />
          </div>
        </div>
      )
    );
  };
  const showRemoveButton = showRemoveProductButton => {
    return (
      showRemoveProductButton && (
        <button
          onClick={() => {
            removeItem(product._id);
            setRun(!run); // run useEffect in parent Cart
          }}
          className="btn btn-outline-danger mt-2 mb-2"
        >
          Quitar producto
        </button>
      )
    );
  };

  // Función para convertir saltos de línea en elementos <br />
  const formatDescription = (text) => {
    if (!text) return '';
    const truncated = text.substring(0, 1000);
    // Dividir por saltos de línea y crear elementos con <br />
    return truncated.split('\n').map((line, index, array) => (
      <React.Fragment key={index}>
        {line}
        {index < array.length - 1 && <br />}
      </React.Fragment>
    ));
  };

  return (
    <div className="card ">
      <div className="card-header card-header-1 ">{product.name}</div>
      <div className="card-body">
        {shouldRedirect(redirect)}
        <ShowImage item={product} url="product" />
        <p className="card-p  mt-2">{formatDescription(product.description)}</p>
        <p className="card-p black-10">{product.price} €</p>
        {showStock(product.quantity)}
        <br />

        {showAddToCartBtn(showAddToCartButton)}

        {showRemoveButton(showRemoveProductButton)}

        {showCartUpdateOptions(cartUpdate)}
      </div>
    </div>
  );
};

export default Card;
