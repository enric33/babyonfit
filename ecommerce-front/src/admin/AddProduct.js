import React, { useState, useEffect } from 'react';
import Layout from '../core/Layout';
import { isAuthenticated } from '../auth';
import { Link } from 'react-router-dom';
import { createProduct } from './apiAdmin';

const AddProduct = () => {
    const [values, setValues] = useState({
        name: '',
        description: '',
        price: '',
        shipping: '',
        quantity: '',
        photo: '',
        loading: false,
        error: '',
        createdProduct: '',
        redirectToProfile: false,
        formData: ''
    });

    const { user, token } = isAuthenticated();
    const {
        name,
        description,
        price,
        shipping,
        quantity,
        loading,
        error,
        createdProduct,
        redirectToProfile,
        formData
    } = values;

    // set form data
    const init = () => {
        const newFormData = new FormData();
        setValues({ ...values, formData: newFormData });
    };

    useEffect(() => {
        init();
    }, []);

    const handleChange = name => event => {
        const value = name === 'photo' ? event.target.files[0] : event.target.value;
        
        // Asegurarse de que formData existe
        setValues(prev => {
            const currentFormData = prev.formData || new FormData();
            currentFormData.set(name, value);
            return { ...prev, [name]: value, formData: currentFormData };
        });
    };

    const clickSubmit = event => {
        event.preventDefault();
        setValues(prev => ({ ...prev, error: '', loading: true }));

        // Verificar que todos los campos estén presentes antes de enviar
        if (!name || !description || !price || !quantity || !shipping) {
            setValues(prev => ({ ...prev, error: 'All fields are required', loading: false }));
            return;
        }

        // Reconstruir FormData con todos los campos actuales
        const submitFormData = formData || new FormData();
        submitFormData.set('name', name);
        submitFormData.set('description', description);
        submitFormData.set('price', price);
        submitFormData.set('quantity', quantity);
        submitFormData.set('shipping', shipping);
        if (values.photo) {
            submitFormData.set('photo', values.photo);
        }

        createProduct(user._id, token, submitFormData).then(data => {
            if (data && data.error) {
                setValues(prev => ({ ...prev, error: data.error, loading: false }));
            } else if (data) {
                setValues({
                    ...values,
                    name: '',
                    description: '',
                    photo: '',
                    price: '',
                    quantity: '',
                    shipping: '',
                    loading: false,
                    createdProduct: data.name,
                    formData: new FormData()
                });
            } else {
                setValues(prev => ({ ...prev, error: 'Respuesta inesperada del servidor', loading: false }));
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
                <label className="text-muted">Envío</label>
                <select onChange={handleChange('shipping')} className="form-control" value={shipping}>
                    <option value="">Selecciona una opción</option>
                    <option value="0">No</option>
                    <option value="1">Sí</option>
                </select>
            </div>

            <div className="form-group">
                <label className="text-muted">Cantidad</label>
                <input onChange={handleChange('quantity')} type="number" className="form-control" value={quantity} />
            </div>

            <button className="btn btn-outline-primary">Crear producto</button>
        </form>
    );

    const showError = () => (
        <div className="alert alert-danger" style={{ display: error ? '' : 'none' }}>
            {error}
        </div>
    );

    const showSuccess = () => (
        <div className="alert alert-info" style={{ display: createdProduct ? '' : 'none' }}>
            <h2>{`${createdProduct}`} ha sido creado.</h2>
        </div>
    );

    const showLoading = () =>
        loading && (
            <div className="alert alert-success">
                <h2>Cargando...</h2>
            </div>
        );

    return (
        <Layout title="Agregar un nuevo producto" description={`Hola ${user.name}, ¿listo para agregar un nuevo producto?`}>
            <div className="row">
                <div className="col-md-8 offset-md-2">
                    {showLoading()}
                    {showSuccess()}
                    {showError()}
                    {newPostForm()}
                </div>
            </div>
        </Layout>
    );
};

export default AddProduct;
