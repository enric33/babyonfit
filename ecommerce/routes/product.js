const express = require("express");
const router = express.Router();

const {
    create,
    productById,
    read,
    remove,
    update,
    list,
    listRelated,
    listBySearch,
    photo,
    listSearch
} = require("../controllers/product");
const { requireSignin, isAuth, isAdmin } = require("../controllers/auth");
const { userById } = require("../controllers/user");

router.get("/product/:productId", read);
// Deshabilitar bodyParser para esta ruta para que formidable pueda parsear multipart/form-data
router.post("/product/create/:userId", requireSignin, isAuth, isAdmin, (req, res, next) => {
    // formidable necesita acceso al stream sin procesar
    if (req._body) {
        delete req._body;
    }
    next();
}, create);
router.delete(
    "/product/:productId/:userId",
    requireSignin,
    isAuth,
    isAdmin,
    remove
);
router.put("/product/:productId/:userId", requireSignin, isAuth, isAdmin, (req, res, next) => {
    console.log('[route] PUT update - Content-Type:', req.headers['content-type']);
    console.log('[route] PUT update - req._body:', req._body);
    console.log('[route] PUT update - req.readable:', req.readable);
    
    // Asegurar que formidable tenga acceso al stream sin procesar
    if (req._body) {
        delete req._body;
        console.log('[route] PUT update - req._body eliminado');
    }
    if (req.body && Object.keys(req.body).length > 0) {
        console.log('[route] PUT update - req.body existe, limpiando:', Object.keys(req.body));
        req.body = {};
    }
    next();
}, update);

router.get("/products", list);
router.get("/products/search", listSearch);
router.get("/products/related/:productId", listRelated);
router.post("/products/by/search", listBySearch);
router.get("/product/photo/:productId", photo);

router.param("userId", userById);
router.param("productId", productById);

module.exports = router;
