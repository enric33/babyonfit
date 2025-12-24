const { Order, CartItem } = require('../models/order');
const { errorHandler } = require('../helpers/dbErrorHandler');
// sendgrid for email npm i @sendgrid/mail
const sgMail = require('@sendgrid/mail');
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

exports.orderById = async (req, res, next, id) => {
    try {
        const order = await Order.findById(id)
            .populate('products.product', 'name price')
            .exec();
        
        if (!order) {
            return res.status(400).json({
                error: 'Order not found'
            });
        }
        req.order = order;
        next();
    } catch (err) {
        return res.status(400).json({
            error: errorHandler(err)
        });
    }
};

exports.create = async (req, res) => {
    try {
        console.log('CREATE ORDER: ', req.body);
        req.body.order.user = req.profile;
        const order = new Order(req.body.order);
        const data = await order.save();
        
        // send email alert to admin
        // order.address
        // order.products.length
        // order.amount
        const emailData = {
            to: 'kaloraat@gmail.com',
            from: 'noreply@ecommerce.com',
            subject: `A new order is received`,
            html: `
            <p>Customer name:</p>
            <p>Total products: ${data.products.length}</p>
            <p>Total cost: ${data.amount}</p>
            <p>Login to dashboard to the order in detail.</p>
        `
        };
        sgMail.send(emailData).catch(emailErr => {
            console.error('Error sending email:', emailErr);
        });
        
        res.json(data);
    } catch (error) {
        console.error('Order create error:', error);
        return res.status(400).json({
            error: errorHandler(error)
        });
    }
};

exports.listOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('user', '_id name address')
            .sort('-created')
            .exec();
        
        res.json(orders);
    } catch (err) {
        return res.status(400).json({
            error: errorHandler(err)
        });
    }
};

exports.getStatusValues = (req, res) => {
    res.json(Order.schema.path('status').enumValues);
};

exports.updateOrderStatus = async (req, res) => {
    try {
        const order = await Order.findByIdAndUpdate(
            req.body.orderId,
            { $set: { status: req.body.status } },
            { new: true }
        ).exec();
        
        if (!order) {
            return res.status(400).json({
                error: 'Order not found'
            });
        }
        
        res.json(order);
    } catch (err) {
        return res.status(400).json({
            error: errorHandler(err)
        });
    }
};

