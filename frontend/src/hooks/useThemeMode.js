import { useContext } from "react";
import { ThemeModeContext } from "../context/themeModeContext.js";

export default function useThemeMode() {
    const context = useContext(ThemeModeContext);

    if (!context) {
        throw new Error(
            "useThemeMode must be used inside AppThemeProvider"
        );
    }

    return context;
}