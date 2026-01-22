"use strict";

/**
 * Get unique error field name
 */
const uniqueMessage = error => {
    let output;
    try {
        let fieldName = error.message.substring(
            error.message.lastIndexOf(".$") + 2,
            error.message.lastIndexOf("_1")
        );
        output =
            fieldName.charAt(0).toUpperCase() +
            fieldName.slice(1) +
            " already exists";
    } catch (ex) {
        output = "Unique field already exists";
    }

    return output;
};

/**
 * Get the error message from error object
 * Nota: Mongoose usa "errors", no "errorors"
 */
exports.errorHandler = error => {
    if (!error) return "Error desconocido";
    
    let message = "";

    if (error.code) {
        switch (error.code) {
            case 11000:
            case 11001:
                message = uniqueMessage(error);
                break;
            default:
                message = "Error en la base de datos";
        }
    } else if (error.errors) {
        const msgs = [];
        for (const key of Object.keys(error.errors)) {
            const e = error.errors[key];
            if (e && e.message) msgs.push(`${key}: ${e.message}`);
        }
        message = msgs.length ? msgs.join("; ") : (error.message || "Error de validación");
    }

    const finalMessage = message || error.message || "Error desconocido";
    return finalMessage.trim() || "Error desconocido";
};

