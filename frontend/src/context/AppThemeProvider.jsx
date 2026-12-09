import {
    useState,
    useMemo,
    useEffect,
    useCallback,
} from "react";

import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";

import { ThemeModeContext } from "./themeModeContext.js";
import { getAppTheme } from "../theme/index.js";

const STORAGE_KEY = "browser-playground:theme";

const getInitialMode = () => {
    try {
        const savedMode = localStorage.getItem(STORAGE_KEY);

        if (savedMode === "light" || savedMode === "dark") {
            return savedMode;
        }
    } catch {
        // Storage may be unavailable or blocked.
    }

    return "dark";
};

export default function AppThemeProvider({ children }) {
    const [mode, setMode] = useState(getInitialMode);

    const toggleTheme = useCallback(() => {
        setMode((previousMode) =>
            previousMode === "dark" ? "light" : "dark"
        );
    }, []);

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, mode);
        } catch (error) {
            console.warn("Unable to persist theme preference:", error);
        }
    }, [mode]);

    const theme = useMemo(() => getAppTheme(mode), [mode]);

    const contextValue = useMemo(
        () => ({
            mode,
            toggleTheme,
        }),
        [mode, toggleTheme]
    );

    return (
        <ThemeModeContext.Provider value={contextValue}>
            <ThemeProvider theme={theme}>
                <CssBaseline />
                {children}
            </ThemeProvider>
        </ThemeModeContext.Provider>
    );
}