import api from "./api.js";

export const login = async (payload) => {
    const response = await api.post(
        "/auth/login",
        payload
    );

    return response.data;
};

export const getCurrentUser = async () => {
    const response = await api.get("/auth/me");

    return response.data;
};

export const getProtectedData = async () => {
    const response = await api.get("/auth/protected");

    return response.data;
};

export const logout = async () => {
    const response = await api.post("/auth/logout");

    return response.data;
};