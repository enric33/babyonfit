import React, { useState, useEffect } from 'react';
import Layout from '../core/Layout';
import { isAuthenticated } from '../auth';
import { Link, Redirect } from 'react-router-dom';
import { getProduct, updateProduct } from './apiAdmin';

const UpdateProduct = ({ match }) => {
    const [values, setValues] = useState({
        name: '',
        description: '',
        price: '',
        quantity: '',
        photo: '',
        loading: false,
        error: false,
        createdProduct: '',
        redirectToProfile: false,
        formData: ''
    });

    const { user, token } = isAuthenticated();
    const {
        name,
        description,
        price,
        quantity,
        loading,
        error,
        createdProduct,
        redirectToProfile
    } = values;

    const init = productId => {
        console.log('[UpdateProduct] init cargando producto', productId);
        getProduct(productId).then(data => {
            if (data.error) {
                console.error('[UpdateProduct] init error', data.error);
                setValues({ ...values, error: data.error });
            } else {
                console.log('[UpdateProduct] init OK', data.name, data.price);
                // Convertir precio a string para preservar decimales exactos
                const priceStr = data.price != null ? String(data.price) : '';
                setValues({
                    ...values,
                    name: data.name,
                    description: data.description,
                    price: priceStr,
                    quantity: data.quantity != null ? String(data.quantity) : '',
                    formData: new FormData()
                });
            }
        });
    };

    useEffect(() => {
        init(match.params.productId);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleChange = name => event => {
        let value = name === 'photo' ? event.target.files[0] : event.target.value;
        
        // Para cantidad, solo permitir números enteros
        if (name === 'quantity') {
            // Eliminar cualquier carácter que no sea dígito
            value = value.replace(/[^0-9]/g, '');
        }
        
        setValues({ ...values, [name]: value });
    };

    const clickSubmit = event => {
        event.preventDefault();
        
        // Validar campos
        if (!name || !description || !name.trim() || !description.trim()) {
            setValues({ ...values, error: 'Nombre y descripción son obligatorios' });
            return;
        }
        
        // Validar precio: debe ser un número válido (puede tener decimales)
        const priceTrimmed = price.trim();
        if (!priceTrimmed) {
            setValues({ ...values, error: 'El precio es obligatorio' });
            return;
        }
        const priceNum = parseFloat(priceTrimmed);
        if (isNaN(priceNum) || priceNum < 0) {
            setValues({ ...values, error: 'Precio debe ser un número ≥ 0' });
            return;
        }
        
        // Validar cantidad: debe ser un número entero
        const quantityTrimmed = quantity.trim();
        if (!quantityTrimmed) {
            setValues({ ...values, error: 'La cantidad es obligatoria' });
            return;
        }
        const quantityNum = parseInt(quantityTrimmed, 10);
        if (isNaN(quantityNum) || quantityNum < 0 || !Number.isInteger(quantityNum)) {
            setValues({ ...values, error: 'Cantidad debe ser un número entero ≥ 0' });
            return;
        }
        
        setValues({ ...values, error: '', loading: true });

        const submitFormData = new FormData();
        submitFormData.set('name', name.trim());
        submitFormData.set('description', description.trim());
        // Enviar precio como string para preservar decimales exactos
        submitFormData.set('price', priceTrimmed);
        submitFormData.set('quantity', String(quantityNum));
        submitFormData.set('shipping', '0');
        if (values.photo) submitFormData.set('photo', values.photo);

        console.log('[UpdateProduct] submit enviando', { name, description, price: priceTrimmed, quantity: quantityNum, hasPhoto: !!values.photo });

        updateProduct(match.params.productId, user._id, token, submitFormData).then(data => {
            try {
                if (data && data.error) {
                    console.error('[UpdateProduct] submit error', data.error);
                    setValues(prev => ({ ...prev, error: data.error, loading: false }));
                } else if (data && data._id) {
                    console.log('[UpdateProduct] submit OK, redirigiendo a /admin/products');
                    // Pequeño delay para asegurar que el estado esté listo antes de redirigir
                    setTimeout(() => {
                        setValues(prev => ({
                            ...prev,
                            name: '',
                            description: '',
                            photo: '',
                            price: '',
                            quantity: '',
                            loading: false,
                            error: false,
                            redirectToProfile: true,
                            createdProduct: data.name || ''
                        }));
                    }, 150);
                } else {
                    console.error('[UpdateProduct] submit respuesta inesperada', data);
                    setValues(prev => ({ ...prev, error: 'Respuesta inesperada del servidor', loading: false }));
                }
            } catch (err) {
                console.error('[UpdateProduct] Error procesando respuesta:', err);
                setValues(prev => ({ ...prev, error: 'Error al procesar la respuesta', loading: false }));
            }
        }).catch(err => {
            console.error('[UpdateProduct] Error en updateProduct:', err);
            setValues(prev => ({ ...prev, error: 'Error de conexión. Intenta de nuevo.', loading: false }));
        });
    };

    const newPostForm = () => (
        <form className="mb-3" onSubmit={clickSubmit}>
            <h4>Foto del producto</h4>
            <div className="form-group">
                <label className="btn btn-secondary">
                    <input onChange={handleChange('photo')} type="file" name="photo" accept="image/*" />
                </label>
            </div>

            <div className="form-group">
                <label className="text-muted">Nombre</label>
                <input onChange={handleChange('name')} type="text" className="form-control" value={name} />
            </div>

            <div className="form-group">
                <label className="text-muted">Descripción</label>
                <textarea onChange={handleChange('description')} className="form-control" value={description} />
            </div>

            <div className="form-group">
                <label className="text-muted">Precio</label>
                <input 
                    onChange={handleChange('price')} 
                    type="number" 
                    className="form-control" 
                    value={price}
                    step="any"
                    min="0"
                    placeholder="0.00"
                />
            </div>

            <div className="form-group">
                <label className="text-muted">Cantidad</label>
                <input 
                    onChange={handleChange('quantity')} 
                    type="number" 
                    className="form-control" 
                    value={quantity}
                    step="1"
                    min="0"
                    placeholder="0"
                />
            </div>

            <button className="btn btn-outline-primary">Actualizar producto</button>
        </form>
    );

    const showError = () => (
        <div className="alert alert-danger" style={{ display: error ? '' : 'none' }}>
            {error}
        </div>
    );

    const showSuccess = () => (
        <div className="alert alert-info" style={{ display: createdProduct ? '' : 'none' }}>
            <h2>{`${createdProduct}`} se ha actualizado.</h2>
        </div>
    );

    const showLoading = () =>
        loading && (
            <div className="alert alert-success">
                <h2>Cargando...</h2>
            </div>
        );

    const redirectUser = () => {
        if (redirectToProfile && !error) {
            return <Redirect to="/admin/products" />;
        }
    };

    return (
        <Layout title="Actualizar producto" description={`Hola ${user.name}, edita los detalles del producto.`} className="container-fluid">
            <div className="mb-3" style={{ marginLeft: '-15px', marginRight: '-15px', paddingLeft: '15px' }}>
                <Link to="/admin/products" className="btn btn-outline-primary">← Volver</Link>
            </div>
            <div className="row">
                <div className="col-md-8 offset-md-2">
                    {showLoading()}
                    {showSuccess()}
                    {showError()}
                    {newPostForm()}
                    {redirectUser()}
                </div>
            </div>
        </Layout>
    );
};

export default UpdateProduct;
