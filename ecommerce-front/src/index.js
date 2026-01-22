import React from "react";
import { createRoot } from "react-dom/client";
import Routes from "./Routes";
import { ErrorBoundary } from "./core/ErrorBoundary";

const container = document.getElementById("root");
const root = createRoot(container);
root.render(
    <ErrorBoundary>
        <Routes />
    </ErrorBoundary>
);
