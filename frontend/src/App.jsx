import { BrowserRouter } from "react-router-dom";

import AppThemeProvider from "./context/AppThemeProvider.jsx";
import AppRoutes from "./routes/AppRoutes.jsx";

export default function App() {
    return (
        <AppThemeProvider>
            <BrowserRouter>
                <AppRoutes />
            </BrowserRouter>
        </AppThemeProvider>
    );
}