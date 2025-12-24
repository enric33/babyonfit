const User = require('../models/user');
const braintree = require('braintree');
require('dotenv').config();

const gateway = new braintree.BraintreeGateway({
    environment: braintree.Environment.Sandbox, // Production
    merchantId: process.env.BRAINTREE_MERCHANT_ID,
    publicKey: process.env.BRAINTREE_PUBLIC_KEY,
    privateKey: process.env.BRAINTREE_PRIVATE_KEY
});

exports.generateToken = (req, res) => {
    gateway.clientToken.generate({}, (err, response) => {
        if (err) {
            res.status(500).send(err);
        } else {
            res.send(response);
        }
    });
};

exports.processPayment = (req, res) => {
    let nonceFromTheClient = req.body.paymentMethodNonce;
    let amountFromTheClient = req.body.amount;
    
    // Asegurar que el monto sea un string con formato correcto (ej: "10.00")
    let amountString;
    if (typeof amountFromTheClient === 'number') {
        amountString = amountFromTheClient.toFixed(2);
    } else if (typeof amountFromTheClient === 'string') {
        // Convertir a número y luego a string con 2 decimales
        const amountNum = parseFloat(amountFromTheClient);
        if (isNaN(amountNum)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid amount format'
            });
        }
        amountString = amountNum.toFixed(2);
    } else {
        return res.status(400).json({
            success: false,
            message: 'Amount is required'
        });
    }
    
    // charge
    gateway.transaction.sale(
        {
            amount: amountString,
            paymentMethodNonce: nonceFromTheClient,
            options: {
                submitForSettlement: true
            }
        },
        (error, result) => {
            if (error) {
                console.error('Braintree payment error:', error);
                res.status(500).json(error);
            } else {
                res.json(result);
            }
        }
    );
};
