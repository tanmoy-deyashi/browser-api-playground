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

import IndexedDBPage from "../pages/IndexedDB/index.jsx";
import CacheStoragePage from "../pages/CacheStorage/index.jsx";
import HttpOnlyCookiesPage from "../pages/HttpOnlyCookies/index.jsx";
import AuthenticationPage from "../pages/Authentication/index.jsx";

import ManifestPage from "../pages/Manifest";
import ServiceWorkersPage from "../pages/ServiceWorkers";

import BackgroundSyncPage from "../pages/BackgroundSync";
import BackgroundFetchPage from "../pages/BackgroundFetch";
import PeriodicSyncPage from "../pages/PeriodicSync";

import { navigationItems } from "../config/navigation.js";

const pageComponents = {
    "/local-storage": LocalStoragePage,
    "/session-storage": SessionStoragePage,
    "/cookies": CookiesPage,
    "/indexed-db": IndexedDBPage,
    "/cache-storage": CacheStoragePage,
    "/http-only-cookies": HttpOnlyCookiesPage,
    "/authentication": AuthenticationPage,
    "/manifest": ManifestPage,
    "/service-workers": ServiceWorkersPage,
    "/background-sync": BackgroundSyncPage,
    "/background-fetch": BackgroundFetchPage,
    "/periodic-sync": PeriodicSyncPage,
};

export default function AppRoutes() {
    return (
        <Routes>
            <Route element={<MainLayout />}>
                <Route index element={<Dashboard />} />

                {navigationItems
                    .filter((item) => item.path !== "/")
                    .map((item) => {
                        const PageComponent = pageComponents[item.path];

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