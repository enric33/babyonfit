const User = require('../models/user');
const jwt = require('jsonwebtoken'); // to generate signed token
const { expressjwt: expressJwt } = require('express-jwt'); // for authorization check
const { errorHandler } = require('../helpers/dbErrorHandler');

// using promise
exports.signup = async (req, res) => {
    try {
    // console.log("req.body", req.body);
    const user = new User(req.body);
        const savedUser = await user.save();
        savedUser.salt = undefined;
        savedUser.hashed_password = undefined;
        res.json({
            user: savedUser
        });
    } catch (err) {
            return res.status(400).json({
                error: 'Ese correo ya está registrado'
            });
        }
};

// using async/await
// exports.signup = async (req, res) => {
//     try {
//         const user = await new User(req.body);
//         console.log(req.body);

//         await user.save((err, user) => {
//             if (err) {
//                 // return res.status(400).json({ err });
//                 return res.status(400).json({
//                     error: 'Email is taken'
//                 });
//             }
//             res.status(200).json({ user });
//         });
//     } catch (err) {
//         console.error(err.message);
//     }
// };

exports.signin = async (req, res) => {
    // find the user based on email
    const { email, password } = req.body;
    console.log('Signin attempt - Email:', email, 'Type:', typeof email);
    console.log('Signin attempt - Password length:', password ? password.length : 0);
    console.log('Request body:', JSON.stringify(req.body));
    
    if (!email || !password) {
        return res.status(400).json({
            error: 'El correo y la contraseña son obligatorios'
        });
    }
    
    try {
        // Buscar con trim para eliminar espacios
        const trimmedEmail = email.trim().toLowerCase();
        console.log('Searching for email:', trimmedEmail);
        
        const user = await User.findOne({ email: trimmedEmail }).exec();
        console.log('User found:', user ? 'YES' : 'NO');
        
        if (!user) {
            // Intentar buscar sin lowercase por si acaso
            const user2 = await User.findOne({ email: email.trim() }).exec();
            console.log('User found (without lowercase):', user2 ? 'YES' : 'NO');
            
            // Listar todos los emails en la BD para debug
            const allUsers = await User.find({}).select('email').exec();
            console.log('All emails in DB:', allUsers.map(u => u.email));
            
            return res.status(400).json({
                error: 'No existe un usuario con ese correo. Regístrate primero'
            });
        }
        
        // if user is found make sure the email and password match
        // create authenticate method in user model
        const isAuthenticated = user.authenticate(password);
        console.log('Password match:', isAuthenticated);
        
        if (!isAuthenticated) {
            return res.status(401).json({
                error: 'El correo y la contraseña no coinciden'
            });
        }
        
        // generate a signed token with user id and secret
        const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET);
        // persist the token as 't' in cookie with expiry date
        res.cookie('t', token, { expire: new Date() + 9999 });
        // return response with user and token to frontend client
        const { _id, name, email: userEmail, role } = user;
        console.log('Signin successful:', userEmail);
        return res.json({ token, user: { _id, email: userEmail, name, role } });
    } catch (err) {
        console.error('Signin error:', err);
        return res.status(400).json({
            error: 'Error al buscar usuario. Intenta de nuevo.'
        });
    }
};

exports.signout = (req, res) => {
    res.clearCookie('t');
    res.json({ message: 'Signout success' });
};

exports.requireSignin = expressJwt({
    secret: process.env.JWT_SECRET,
    algorithms: ['HS256'],
    requestProperty: 'auth'
});

exports.isAuth = (req, res, next) => {
    let user = req.profile && req.auth && req.profile._id == req.auth._id;
    if (!user) {
        return res.status(403).json({
            error: 'Acceso denegado'
        });
    }
    next();
};

exports.isAdmin = (req, res, next) => {
    if (req.profile.role !== 1) {
        return res.status(403).json({
            error: 'Recurso de administrador. Acceso denegado'
        });
    }
    next();
};

/**
 * google login full
 * https://www.udemy.com/instructor/communication/qa/7520556/detail/
 */
