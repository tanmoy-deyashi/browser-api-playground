import { BrowserRouter } from "react-router-dom";

import AppThemeProvider from "./context/AppThemeProvider.jsx";

import PWAProvider from "./context/PWAProvider";
import AppRoutes from "./routes/AppRoutes.jsx";

export default function App() {
    return (
        <AppThemeProvider>
            <PWAProvider>
                <BrowserRouter>
                    <AppRoutes />
                </BrowserRouter>
            </PWAProvider>
        </AppThemeProvider>
    );
}