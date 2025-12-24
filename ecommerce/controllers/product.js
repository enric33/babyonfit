const formidable = require('formidable');
const _ = require('lodash');
const fs = require('fs');
const Product = require('../models/product');
const { errorHandler } = require('../helpers/dbErrorHandler');

exports.productById = async (req, res, next, id) => {
    try {
        const product = await Product.findById(id).exec();
        
        if (!product) {
            return res.status(400).json({
                error: 'Product not found'
            });
        }
        req.product = product;
        next();
    } catch (err) {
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

        if (!name || !description || !price || quantity === undefined || quantity === '' || shipping === undefined || shipping === '' || shipping === 'Please select') {
            console.log('Missing fields:', { name: !!name, description: !!description, price: !!price, quantity: !!quantity, shipping: shipping });
            return res.status(400).json({
                error: 'All fields are required'
            });
        }

        // Crear objeto normalizado con los campos
        const productData = {
            name,
            description,
            price,
            quantity,
            shipping: shipping === '1' || shipping === 'true' || shipping === true
        };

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
    let form = new formidable.IncomingForm();
    form.keepExtensions = true;
    form.parse(req, async (err, fields, files) => {
        if (err) {
            return res.status(400).json({
                error: 'Image could not be uploaded'
            });
        }

        let product = req.product;
        product = _.extend(product, fields);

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
                console.log('Photo updated successfully, size:', product.photo.data.length, 'bytes, contentType:', product.photo.contentType);
            } catch (fileError) {
                console.error('Error reading photo file:', fileError);
                return res.status(400).json({
                    error: 'Error reading image file'
                });
            }
        }

        try {
            const result = await product.save();
            res.json(result);
        } catch (saveErr) {
            return res.status(400).json({
                error: errorHandler(saveErr)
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
        let limit = req.query.limit ? parseInt(req.query.limit) : 6;

        const products = await Product.find()
            .select('-photo')
            .sort([[sortBy, order]])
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
    if (req.product && req.product.photo && req.product.photo.data) {
        res.set('Content-Type', req.product.photo.contentType || 'image/jpeg');
        res.set('Content-Length', req.product.photo.data.length);
        return res.send(req.product.photo.data);
    }
    // Si no hay foto, devolver un error 404 con mensaje claro
    return res.status(404).json({
        error: 'Photo not found for this product'
    });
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
