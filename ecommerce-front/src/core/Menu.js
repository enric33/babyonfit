import React, { Fragment } from "react";
import { Link, withRouter } from "react-router-dom";
import { signout, isAuthenticated } from "../auth";
import { itemTotal } from "./cartHelpers";

const Menu = ({ history }) => {
    // Validación defensiva: verificar autenticación de forma segura
    let auth = null;
    try {
        auth = isAuthenticated();
    } catch (err) {
        console.error('Error verificando autenticación en Menu:', err);
        auth = null;
    }
    
    const user = auth && auth.user ? auth.user : null;
    const userRole = user ? user.role : null;
    
    const activeClass = path =>
        history && history.location && history.location.pathname === path ? "active-nav" : "";

    return (
        <nav className="main-nav">
            <div className="nav-brand">BabyOnFit</div>
            <ul className="nav-links">
                <li className="nav-item">
                    <Link
                        className={`nav-link modern-nav-link ${activeClass("/")}`}
                        to="/"
                    >
                        Inicio
                    </Link>
                </li>

                <li className="nav-item">
                    <Link
                        className={`nav-link modern-nav-link ${activeClass("/shop")}`}
                        to="/shop"
                    >
                        Tienda
                    </Link>
                </li>

                <li className="nav-item">
                    <Link
                        className={`nav-link modern-nav-link ${activeClass("/cart")}`}
                        to="/cart"
                    >
                        Carrito{" "}
                        <span className="cart-badge">{itemTotal()}</span>
                    </Link>
                </li>

                {auth && userRole === 0 && (
                    <li className="nav-item">
                        <Link
                            className={`nav-link modern-nav-link ${activeClass("/user/dashboard")}`}
                            to="/user/dashboard"
                        >
                            Panel
                        </Link>
                    </li>
                )}

                {auth && userRole === 1 && (
                    <li className="nav-item">
                        <Link
                            className={`nav-link modern-nav-link ${activeClass("/admin/dashboard")}`}
                            to="/admin/dashboard"
                        >
                            Panel
                        </Link>
                    </li>
                )}

                {!auth && (
                    <Fragment>
                        <li className="nav-item">
                            <Link
                                className={`nav-link modern-nav-link ${activeClass("/signin")}`}
                                to="/signin"
                            >
                                Iniciar sesión
                            </Link>
                        </li>

                        <li className="nav-item">
                            <Link
                                className={`nav-link modern-nav-link ${activeClass("/signup")}`}
                                to="/signup"
                            >
                                Crear cuenta
                            </Link>
                        </li>
                    </Fragment>
                )}

                {auth && (
                    <li className="nav-item">
                        <span
                            className="nav-link modern-nav-link"
                            style={{ cursor: "pointer" }}
                            onClick={() => {
                                try {
                                    signout(() => {
                                        if (history && history.push) {
                                            history.push("/");
                                        } else {
                                            window.location.href = "/";
                                        }
                                    });
                                } catch (err) {
                                    console.error('Error en signout:', err);
                                    window.location.href = "/";
                                }
                            }}
                        >
                            Cerrar sesión
                        </span>
                    </li>
                )}
            </ul>
        </nav>
    );
};

export default withRouter(Menu);
