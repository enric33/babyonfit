const User = require('../models/user');
const { Order } = require('../models/order');
const { errorHandler } = require('../helpers/dbErrorHandler');

exports.userById = async (req, res, next, id) => {
    try {
        const user = await User.findById(id).exec();
        if (!user) {
            return res.status(400).json({
                error: 'User not found'
            });
        }
        req.profile = user;
        next();
    } catch (err) {
        return res.status(400).json({
            error: 'User not found'
        });
    }
};

exports.read = (req, res) => {
    req.profile.hashed_password = undefined;
    req.profile.salt = undefined;
    return res.json(req.profile);
};

// exports.update = (req, res) => {
//     console.log('user update', req.body);
//     req.body.role = 0; // role will always be 0
//     User.findOneAndUpdate({ _id: req.profile._id }, { $set: req.body }, { new: true }, (err, user) => {
//         if (err) {
//             return res.status(400).json({
//                 error: 'You are not authorized to perform this action'
//             });
//         }
//         user.hashed_password = undefined;
//         user.salt = undefined;
//         res.json(user);
//     });
// };

exports.update = async (req, res) => {
    // console.log('UPDATE USER - req.user', req.user, 'UPDATE DATA', req.body);
    const { name, password } = req.body;

    try {
        const user = await User.findById(req.profile._id).exec();
        
        if (!user) {
            return res.status(400).json({
                error: 'User not found'
            });
        }
        
        if (!name) {
            return res.status(400).json({
                error: 'Name is required'
            });
        } else {
            user.name = name;
        }

        if (password) {
            if (password.length < 6) {
                return res.status(400).json({
                    error: 'Password should be min 6 characters long'
                });
            } else {
                user.password = password;
            }
        }

        const updatedUser = await user.save();
        updatedUser.hashed_password = undefined;
        updatedUser.salt = undefined;
        res.json(updatedUser);
    } catch (err) {
        console.log('USER UPDATE ERROR', err);
        return res.status(400).json({
            error: 'User update failed'
        });
    }
};

exports.addOrderToUserHistory = async (req, res, next) => {
    try {
        let history = [];

        req.body.order.products.forEach(item => {
            history.push({
                _id: item._id,
                name: item.name,
                description: item.description,
                quantity: item.count,
                transaction_id: req.body.order.transaction_id,
                amount: req.body.order.amount
            });
        });

        await User.findByIdAndUpdate(
            req.profile._id,
            { $push: { history: history } },
            { new: true }
        ).exec();
        
        next();
    } catch (error) {
        return res.status(400).json({
            error: 'Could not update user purchase history'
        });
    }
};

exports.purchaseHistory = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.profile._id })
            .populate('user', '_id name')
            .sort('-created')
            .exec();
        
        res.json(orders);
    } catch (err) {
        return res.status(400).json({
            error: errorHandler(err)
        });
    }
};

exports.getCart = async (req, res) => {
    try {
        const user = await User.findById(req.profile._id).exec();
        if (!user) {
            return res.status(400).json({
                error: 'User not found'
            });
        }
        res.json(user.cart || []);
    } catch (err) {
        return res.status(400).json({
            error: errorHandler(err)
        });
    }
};

exports.saveCart = async (req, res) => {
    try {
        const { cart } = req.body;
        const user = await User.findByIdAndUpdate(
            req.profile._id,
            { $set: { cart: cart || [] } },
            { new: true }
        ).exec();
        
        if (!user) {
            return res.status(400).json({
                error: 'User not found'
            });
        }
        
        res.json(user.cart || []);
    } catch (err) {
        return res.status(400).json({
            error: errorHandler(err)
        });
    }
};
