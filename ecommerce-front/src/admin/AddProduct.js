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
        quantity,
        loading,
        error,
        createdProduct,
        formData
    } = values;

    // set form data
    const init = () => {
        const newFormData = new FormData();
        setValues({ ...values, formData: newFormData });
    };

    useEffect(() => {
        init();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleChange = name => event => {
        let value = name === 'photo' ? event.target.files[0] : event.target.value;
        
        // Para cantidad, solo permitir números enteros
        if (name === 'quantity') {
            // Eliminar cualquier carácter que no sea dígito
            value = value.replace(/[^0-9]/g, '');
        }
        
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
        if (!name || !description || !price || !quantity) {
            setValues(prev => ({ ...prev, error: 'Todos los campos son obligatorios', loading: false }));
            return;
        }

        // Validar precio
        const priceTrimmed = price.trim();
        const priceNum = parseFloat(priceTrimmed);
        if (isNaN(priceNum) || priceNum < 0) {
            setValues(prev => ({ ...prev, error: 'Precio debe ser un número ≥ 0', loading: false }));
            return;
        }

        // Validar cantidad: debe ser un número entero
        const quantityTrimmed = quantity.trim();
        const quantityNum = parseInt(quantityTrimmed, 10);
        if (isNaN(quantityNum) || quantityNum < 0 || !Number.isInteger(quantityNum)) {
            setValues(prev => ({ ...prev, error: 'Cantidad debe ser un número entero ≥ 0', loading: false }));
            return;
        }

        // Reconstruir FormData con todos los campos actuales
        const submitFormData = formData || new FormData();
        submitFormData.set('name', name.trim());
        submitFormData.set('description', description.trim());
        // Enviar precio como string para preservar decimales exactos
        submitFormData.set('price', priceTrimmed);
        submitFormData.set('quantity', String(quantityNum));
        submitFormData.set('shipping', '0'); // Los cursos no requieren envío
        if (values.photo) {
            submitFormData.set('photo', values.photo);
        }

        createProduct(user._id, token, submitFormData).then(data => {
            try {
                if (data && data.error) {
                    setValues(prev => ({ ...prev, error: data.error, loading: false }));
                } else if (data) {
                    // Pequeño delay para asegurar que el estado esté listo
                    setTimeout(() => {
                        setValues(prev => ({
                            ...prev,
                            name: '',
                            description: '',
                            photo: '',
                            price: '',
                            quantity: '',
                            loading: false,
                            createdProduct: data.name || '',
                            formData: new FormData()
                        }));
                    }, 150);
                } else {
                    setValues(prev => ({ ...prev, error: 'Respuesta inesperada del servidor', loading: false }));
                }
            } catch (err) {
                console.error('[AddProduct] Error procesando respuesta:', err);
                setValues(prev => ({ ...prev, error: 'Error al procesar la respuesta', loading: false }));
            }
        }).catch(err => {
            console.error('[AddProduct] Error en createProduct:', err);
            setValues(prev => ({ ...prev, error: 'Error de conexión. Intenta de nuevo.', loading: false }));
        });
    };

    const newPostForm = () => (
        <form className="mb-3 add-product-form" onSubmit={clickSubmit}>
            <div className="form-group add-product-photo-group">
                <label className="add-product-photo-label">
                    <h4 className="add-product-section-title">Foto del producto</h4>
                    <div className="add-product-file-wrapper">
                        <input 
                            onChange={handleChange('photo')} 
                            type="file" 
                            name="photo" 
                            accept="image/*" 
                            className="add-product-file-input"
                        />
                        <span className="add-product-file-button">
                            {values.photo ? 'Cambiar imagen' : 'Seleccionar imagen'}
                        </span>
                        {values.photo && (
                            <span className="add-product-file-name">{values.photo.name}</span>
                        )}
                    </div>
                </label>
            </div>

            <div className="form-group">
                <label className="add-product-label">Nombre</label>
                <input 
                    onChange={handleChange('name')} 
                    type="text" 
                    className="form-control add-product-input" 
                    value={name}
                    placeholder="Nombre del producto"
                />
            </div>

            <div className="form-group">
                <label className="add-product-label">Descripción</label>
                <textarea 
                    onChange={handleChange('description')} 
                    className="form-control add-product-textarea" 
                    value={description}
                    rows="5"
                    placeholder="Describe el producto..."
                />
            </div>

            <div className="add-product-row">
                <div className="form-group add-product-col">
                    <label className="add-product-label">Precio (€)</label>
                    <input 
                        onChange={handleChange('price')} 
                        type="number" 
                        className="form-control add-product-input" 
                        value={price}
                        placeholder="0.00"
                        step="0.01"
                        min="0"
                    />
                </div>

                <div className="form-group add-product-col">
                    <label className="add-product-label">Cantidad</label>
                    <input 
                        onChange={handleChange('quantity')} 
                        type="number" 
                        className="form-control add-product-input" 
                        value={quantity}
                        placeholder="0"
                        step="1"
                        min="0"
                    />
                </div>
            </div>

            <button 
                type="submit"
                className="btn btn-outline-primary add-product-submit-btn"
                disabled={loading}
            >
                {loading ? 'Creando...' : 'Crear producto'}
            </button>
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
        <Layout title="Agregar un nuevo producto" description={`Hola ${user.name}, ¿listo para agregar un nuevo producto?`} className="container-fluid add-product-page">
            <div className="mb-3" style={{ marginLeft: '-15px', marginRight: '-15px', paddingLeft: '15px' }}>
                <Link to="/admin/dashboard" className="btn btn-outline-primary">← Volver</Link>
            </div>
            <div className="row add-product-row">
                <div className="col-12 col-lg-10 col-xl-8 mx-auto add-product-col">
                    <div className="card add-product-card">
                        <div className="card-body">
                            {showLoading()}
                            {showSuccess()}
                            {showError()}
                            {newPostForm()}
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default AddProduct;
