import { StrictMode, useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import "./index.css";

import App from "./App.jsx";

import { ThemeProvider } from "./context/ThemeContext.jsx";
import { DiscountProvider } from "./context/DiscountContext.jsx";
import { CartProvider } from "./context/CartContext.jsx";
import { ProductProvider } from "./context/ProductContext.jsx";

// =====================================================
// AOS INITIALIZATION
// =====================================================

// =====================================================
// APP RENDER
// =====================================================

function StartupReady() {
  useLayoutEffect(() => {
    clearTimeout(window.__vrajBootTimer);
    document.documentElement.classList.remove("vraj-booting", "vraj-boot-failed");
  }, []);
  return null;
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <DiscountProvider>
          <ProductProvider>
            <CartProvider>
              <App />
              <StartupReady />
            </CartProvider>
          </ProductProvider>
        </DiscountProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>
);
