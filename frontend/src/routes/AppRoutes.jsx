import {
    Routes,
    Route,
    Navigate,
} from "react-router-dom";

import MainLayout from "../layouts/MainLayout.jsx";
import Dashboard from "../pages/Dashboard/index.jsx";
import PlaceholderPage from "../components/PlaceholderPage.jsx";

import LocalStoragePage from "../pages/LocalStorage/index.jsx";
import SessionStoragePage from "../pages/SessionStorage/index.jsx";
import CookiesPage from "../pages/Cookies/index.jsx";

import { navigationItems } from "../config/navigation.js";

const pageComponents = {
    "/local-storage": LocalStoragePage,
    "/session-storage": SessionStoragePage,
    "/cookies": CookiesPage,
};

export default function AppRoutes() {
    return (
        <Routes>
            <Route element={<MainLayout />}>
                <Route index element={<Dashboard />} />

                {navigationItems
                    .filter((item) => item.path !== "/")
                    .map((item) => {
                        const PageComponent =
                            pageComponents[item.path];

                        return (
                            <Route
                                key={item.path}
                                path={item.path}
                                element={
                                    PageComponent ? (
                                        <PageComponent />
                                    ) : (
                                        <PlaceholderPage
                                            title={item.name}
                                            description={item.description}
                                            icon={item.icon}
                                        />
                                    )
                                }
                            />
                        );
                    })}

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />
            </Route>
        </Routes>
    );
}