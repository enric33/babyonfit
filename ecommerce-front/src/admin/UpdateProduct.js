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
                setValues({
                    ...values,
                    name: data.name,
                    description: data.description,
                    price: data.price,
                    quantity: data.quantity,
                    formData: new FormData()
                });
            }
        });
    };

    useEffect(() => {
        init(match.params.productId);
    }, []);

    const handleChange = name => event => {
        const value = name === 'photo' ? event.target.files[0] : event.target.value;
        setValues({ ...values, [name]: value });
    };

    const clickSubmit = event => {
        event.preventDefault();
        const priceNum = parseFloat(price);
        const quantityNum = parseInt(quantity, 10);
        if (!name || !description || !name.trim() || !description.trim()) {
            setValues({ ...values, error: 'Nombre y descripción son obligatorios' });
            return;
        }
        if (isNaN(priceNum) || priceNum < 0) {
            setValues({ ...values, error: 'Precio debe ser un número ≥ 0' });
            return;
        }
        if (isNaN(quantityNum) || quantityNum < 0) {
            setValues({ ...values, error: 'Cantidad debe ser un número ≥ 0' });
            return;
        }
        setValues({ ...values, error: '', loading: true });

        const submitFormData = new FormData();
        submitFormData.set('name', name.trim());
        submitFormData.set('description', description.trim());
        submitFormData.set('price', String(priceNum));
        submitFormData.set('quantity', String(quantityNum));
        submitFormData.set('shipping', '0');
        if (values.photo) submitFormData.set('photo', values.photo);

        console.log('[UpdateProduct] submit enviando', { name, description, price: priceNum, quantity: quantityNum, hasPhoto: !!values.photo });

        updateProduct(match.params.productId, user._id, token, submitFormData).then(data => {
            if (data && data.error) {
                console.error('[UpdateProduct] submit error', data.error);
                setValues({ ...values, error: data.error, loading: false });
            } else if (data && data._id) {
                console.log('[UpdateProduct] submit OK, redirigiendo a /admin/products');
                setValues({
                    ...values,
                    name: '',
                    description: '',
                    photo: '',
                    price: '',
                    quantity: '',
                    loading: false,
                    error: false,
                    redirectToProfile: true,
                    createdProduct: data.name
                });
            } else {
                console.error('[UpdateProduct] submit respuesta inesperada', data);
                setValues({ ...values, error: 'Respuesta inesperada del servidor', loading: false });
            }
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
                <input onChange={handleChange('price')} type="number" className="form-control" value={price} />
            </div>

            <div className="form-group">
                <label className="text-muted">Cantidad</label>
                <input onChange={handleChange('quantity')} type="number" className="form-control" value={quantity} />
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
                <Link to="/admin/products" className="btn btn-outline-secondary">← Volver</Link>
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
