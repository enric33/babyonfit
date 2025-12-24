import React, { Fragment } from "react";
import { Link, withRouter } from "react-router-dom";
import { signout, isAuthenticated } from "../auth";
import { itemTotal } from "./cartHelpers";

const Menu = ({ history }) => {
    const activeClass = path =>
        history.location.pathname === path ? "active-nav" : "";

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
                        <sup>
                            <small className="cart-badge">{itemTotal()}</small>
                        </sup>
                    </Link>
                </li>

                {isAuthenticated() && isAuthenticated().user.role === 0 && (
                    <li className="nav-item">
                        <Link
                            className={`nav-link modern-nav-link ${activeClass("/user/dashboard")}`}
                            to="/user/dashboard"
                        >
                            Panel
                        </Link>
                    </li>
                )}

                {isAuthenticated() && isAuthenticated().user.role === 1 && (
                    <li className="nav-item">
                        <Link
                            className={`nav-link modern-nav-link ${activeClass("/admin/dashboard")}`}
                            to="/admin/dashboard"
                        >
                            Panel
                        </Link>
                    </li>
                )}

                {!isAuthenticated() && (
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

                {isAuthenticated() && (
                    <li className="nav-item">
                        <span
                            className="nav-link modern-nav-link"
                            style={{ cursor: "pointer" }}
                            onClick={() =>
                                signout(() => {
                                    history.push("/");
                                })
                            }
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
