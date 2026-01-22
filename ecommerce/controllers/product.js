const formidable = require('formidable');
const _ = require('lodash');
const fs = require('fs');
const Product = require('../models/product');
const { errorHandler } = require('../helpers/dbErrorHandler');

exports.productById = async (req, res, next, id) => {
    try {
        // Cargar el producto con todos los campos, incluyendo photo.data
        const product = await Product.findById(id).exec();
        
        if (!product) {
            return res.status(400).json({
                error: 'Product not found'
            });
        }
        
        // Verificar si tiene foto
        if (product.photo && product.photo.data) {
            console.log(`Product ${id} has photo: ${product.photo.data.length} bytes, type: ${product.photo.contentType}`);
        } else {
            console.log(`Product ${id} has NO photo`);
        }
        
        req.product = product;
        next();
    } catch (err) {
        console.error('Error in productById:', err);
        return res.status(400).json({
            error: 'Product not found'
        });
    }
};

exports.read = (req, res) => {
    req.product.photo = undefined;
    return res.json(req.product);
};

exports.create = (req, res) => {
    let form = new formidable.IncomingForm();
    form.keepExtensions = true;
    form.parse(req, (err, fields, files) => {
        if (err) {
            console.error('Formidable parse error:', err);
            return res.status(400).json({
                error: 'Image could not be uploaded'
            });
        }
        
        console.log('Raw fields from formidable:', fields);
        console.log('Raw files from formidable:', files);
        
        // check for all fields
        // formidable puede devolver campos como arrays, así que normalizamos
        const name = Array.isArray(fields.name) ? fields.name[0] : fields.name;
        const description = Array.isArray(fields.description) ? fields.description[0] : fields.description;
        const price = Array.isArray(fields.price) ? fields.price[0] : fields.price;
        const quantity = Array.isArray(fields.quantity) ? fields.quantity[0] : fields.quantity;
        const shipping = Array.isArray(fields.shipping) ? fields.shipping[0] : fields.shipping;

        console.log('Normalized Product fields:', { name, description, price, quantity, shipping });

        if (!name || !description || !price || quantity === undefined || quantity === '') {
            console.log('Missing fields:', { name: !!name, description: !!description, price: !!price, quantity: !!quantity });
            return res.status(400).json({
                error: 'All fields are required'
            });
        }

        // Validar y convertir precio: preservar decimales exactos
        const priceStr = String(price).trim();
        const priceNum = parseFloat(priceStr);
        if (isNaN(priceNum) || priceNum < 0) {
            return res.status(400).json({
                error: 'El precio debe ser un número válido ≥ 0'
            });
        }

        // Validar cantidad: debe ser un número entero
        const quantityStr = String(quantity).trim();
        const quantityNum = parseInt(quantityStr, 10);
        if (isNaN(quantityNum) || quantityNum < 0 || !Number.isInteger(quantityNum)) {
            return res.status(400).json({
                error: 'La cantidad debe ser un número entero ≥ 0'
            });
        }

        // Crear objeto normalizado con los campos
        // Los cursos no requieren envío, siempre será false
        // Preservar saltos de línea en la descripción - solo trim de espacios al inicio/final
        const descriptionStr = String(description);
        const productData = {
            name: String(name).trim(),
            description: descriptionStr.trim(), // trim solo elimina espacios al inicio/final, preserva \n
            price: priceNum, // Usar el número parseado para preservar precisión
            quantity: quantityNum,
            shipping: false // Los cursos son digitales, no requieren envío
        };
        
        console.log('Product data to save:', { name: productData.name, price: productData.price, quantity: productData.quantity });

        let product = new Product(productData);

        // 1kb = 1000
        // 1mb = 1000000

        // Normalizar archivo (formidable puede devolverlo como array)
        const photoFile = Array.isArray(files.photo) ? files.photo[0] : files.photo;
        
        if (photoFile && photoFile.size > 0) {
            // formidable v3 usa filepath, v2 usaba path
            const photoPath = photoFile.filepath || photoFile.path;
            if (!photoPath) {
                console.error('Photo file path not found:', photoFile);
                return res.status(400).json({
                    error: 'Image file path not found'
                });
            }
            
            if (photoFile.size > 1000000) {
                return res.status(400).json({
                    error: 'Image should be less than 1mb in size'
                });
            }
            
            try {
                product.photo.data = fs.readFileSync(photoPath);
                product.photo.contentType = photoFile.mimetype || photoFile.type || 'image/jpeg';
                console.log('Photo saved successfully, size:', product.photo.data.length, 'bytes, contentType:', product.photo.contentType);
            } catch (fileError) {
                console.error('Error reading photo file:', fileError);
                return res.status(400).json({
                    error: 'Error reading image file'
                });
            }
        } else {
            console.log('No photo file provided or file is empty');
        }

        product.save().then((result) => {
            res.json(result);
        }).catch((err) => {
            console.log('PRODUCT CREATE ERROR ', err);
            return res.status(400).json({
                error: errorHandler(err)
            });
        });
    });
};

exports.remove = async (req, res) => {
    try {
        let product = req.product;
        await product.deleteOne();
        res.json({
            message: 'Product deleted successfully'
        });
    } catch (err) {
        return res.status(400).json({
            error: errorHandler(err)
        });
    }
};

exports.update = async (req, res) => {
    console.log('[UPDATE] Inicio update producto', req.product._id);
    let form = new formidable.IncomingForm();
    form.keepExtensions = true;
    form.parse(req, async (err, fields, files) => {
        if (err) {
            console.error('[UPDATE] Formidable parse error:', err);
            return res.status(400).json({
                error: 'Image could not be uploaded'
            });
        }

        console.log('[UPDATE] Raw fields recibidos:', JSON.stringify(fields));
        console.log('[UPDATE] Files recibidos:', Object.keys(files || {}));

        let product = req.product;

        // Formidable devuelve campos como arrays; normalizar igual que en create
        let name = fields.name != null ? (Array.isArray(fields.name) ? fields.name[0] : fields.name) : undefined;
        let description = fields.description != null ? (Array.isArray(fields.description) ? fields.description[0] : fields.description) : undefined;
        let price = fields.price != null ? (Array.isArray(fields.price) ? fields.price[0] : fields.price) : undefined;
        let quantity = fields.quantity != null ? (Array.isArray(fields.quantity) ? fields.quantity[0] : fields.quantity) : undefined;

        if (typeof name === 'string') name = name.trim();
        // Preservar saltos de línea en la descripción - trim solo elimina espacios al inicio/final
        if (typeof description === 'string') {
            // trim() de JavaScript preserva los saltos de línea internos (\n)
            description = description.trim();
        }
        
        // Para precio: preservar decimales exactos usando parseFloat del string original
        let priceNum = NaN;
        if (price !== undefined && price !== '') {
            const priceStr = String(price).trim();
            if (priceStr) {
                priceNum = parseFloat(priceStr);
                // Verificar que sea un número válido y no negativo
                if (isNaN(priceNum) || priceNum < 0) {
                    priceNum = NaN;
                }
            }
        }
        
        // Para cantidad: debe ser un número entero
        let quantityNum = NaN;
        if (quantity !== undefined && quantity !== '') {
            const quantityStr = String(quantity).trim();
            if (quantityStr) {
                const parsed = parseInt(quantityStr, 10);
                // Verificar que sea un entero válido y no negativo
                if (!isNaN(parsed) && parsed >= 0 && Number.isInteger(parsed)) {
                    quantityNum = parsed;
                }
            }
        }

        console.log('[UPDATE] Campos normalizados:', { name, description, price: priceNum, quantity: quantityNum, priceOriginal: price });

        if (name !== undefined && name !== '') product.name = name;
        if (description !== undefined && description !== '') product.description = description;
        if (!isNaN(priceNum) && priceNum >= 0) {
            product.price = priceNum;
            console.log('[UPDATE] Precio asignado:', product.price, 'tipo:', typeof product.price);
        }
        if (!isNaN(quantityNum) && quantityNum >= 0) {
            product.quantity = quantityNum;
        }

        // Normalizar archivo (formidable puede devolverlo como array)
        const photoFile = Array.isArray(files.photo) ? files.photo[0] : files.photo;
        
        if (photoFile && photoFile.size > 0) {
            const photoPath = photoFile.filepath || photoFile.path;
            if (!photoPath) {
                console.error('[UPDATE] Photo file path not found:', photoFile);
                return res.status(400).json({
                    error: 'Image file path not found'
                });
            }
            if (photoFile.size > 1000000) {
                return res.status(400).json({
                    error: 'Image should be less than 1mb in size'
                });
            }
            try {
                product.photo.data = fs.readFileSync(photoPath);
                product.photo.contentType = photoFile.mimetype || photoFile.type || 'image/jpeg';
                console.log('[UPDATE] Foto actualizada, size:', product.photo.data.length);
            } catch (fileError) {
                console.error('[UPDATE] Error reading photo:', fileError);
                return res.status(400).json({
                    error: 'Error reading image file'
                });
            }
        }

        try {
            const result = await product.save();
            console.log('[UPDATE] OK guardado:', result._id, result.name, result.price);
            res.json(result);
        } catch (saveErr) {
            const msg = errorHandler(saveErr);
            console.error('[UPDATE] Error en save:', saveErr.message || saveErr, '→', msg);
            return res.status(400).json({
                error: msg || 'Error al guardar el producto'
            });
        }
    });
};

/**
 * sell / arrival
 * by sell = /products?sortBy=sold&order=desc&limit=4
 * by arrival = /products?sortBy=createdAt&order=desc&limit=4
 * if no params are sent, then all products are returned
 */

exports.list = async (req, res) => {
    try {
        let order = req.query.order ? req.query.order : 'asc';
        let sortBy = req.query.sortBy ? req.query.sortBy : '_id';
        let limit = parseInt(req.query.limit, 10);
        if (isNaN(limit) || limit < 1) limit = 6;

        res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');

        const products = await Product.find()
            .select('-photo')
            .sort([[sortBy, order]])
            .limit(limit)
            .exec();

        console.log('[LIST] Enviando', products.length, 'productos (limit=', limit, ')');
        res.json(products);
    } catch (err) {
        console.error('[LIST] Error:', err);
        return res.status(400).json({
            error: 'Products not found'
        });
    }
};

/**
 * it will find related products (excluding the current product)
 * returns other products
 */

exports.listRelated = async (req, res) => {
    try {
        let limit = req.query.limit ? parseInt(req.query.limit) : 6;

        const products = await Product.find({ _id: { $ne: req.product._id } })
            .limit(limit)
            .exec();
        
        res.json(products);
    } catch (err) {
        return res.status(400).json({
            error: 'Products not found'
        });
    }
};

/**
 * list products by search
 * we will implement product search in react frontend
 * we will show price range in radio buttons
 * as the user clicks on those radio buttons
 * we will make api request and show the products to users based on what he wants
 */

exports.listBySearch = async (req, res) => {
    try {
        let order = req.body.order ? req.body.order : 'desc';
        let sortBy = req.body.sortBy ? req.body.sortBy : '_id';
        let limit = req.body.limit ? parseInt(req.body.limit) : 100;
        let skip = parseInt(req.body.skip);
        let findArgs = {};

        const data = await Product.find(findArgs)
            .select('-photo')
            .sort([[sortBy, order]])
            .skip(skip)
            .limit(limit)
            .exec();
        
        res.json({
            size: data.length,
            data
        });
    } catch (err) {
        return res.status(400).json({
            error: 'Products not found'
        });
    }
};

exports.photo = (req, res) => {
    try {
        if (req.product && req.product.photo && req.product.photo.data) {
            const imageData = req.product.photo.data;
            const contentType = req.product.photo.contentType || 'image/jpeg';
            
            // Verificar que los datos no estén vacíos
            if (!imageData || imageData.length === 0) {
                console.error('Photo data is empty for product:', req.product._id);
                return res.status(404).json({
                    error: 'Photo data is empty'
                });
            }
            
            res.set('Content-Type', contentType);
            res.set('Content-Length', imageData.length);
            res.set('Cache-Control', 'public, max-age=31536000'); // Cache por 1 año
            return res.send(imageData);
        }
        
        // Si no hay foto, devolver un error 404 con mensaje claro
        console.error('Photo not found for product:', req.product ? req.product._id : 'unknown');
        return res.status(404).json({
            error: 'Photo not found for this product'
        });
    } catch (error) {
        console.error('Error serving photo:', error);
        return res.status(500).json({
            error: 'Error serving photo'
        });
    }
};

exports.listSearch = async (req, res) => {
    try {
        // create query object to hold search value
        const query = {};
        // assign search value to query.name
        if (req.query.search) {
            query.name = { $regex: req.query.search, $options: 'i' };
            // find the product based on query object
            const products = await Product.find(query).select('-photo').exec();
            res.json(products);
        } else {
            res.json([]);
        }
    } catch (err) {
        return res.status(400).json({
            error: errorHandler(err)
        });
    }
};

exports.decreaseQuantity = async (req, res, next) => {
    try {
        let bulkOps = req.body.order.products.map(item => {
            return {
                updateOne: {
                    filter: { _id: item._id },
                    update: { $inc: { quantity: -item.count, sold: +item.count } }
                }
            };
        });

        await Product.bulkWrite(bulkOps);
        next();
    } catch (error) {
        console.error('Decrease quantity error:', error);
        return res.status(400).json({
            error: 'Could not update product'
        });
    }
};
