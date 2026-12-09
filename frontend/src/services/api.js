import axios from "axios";

const api = axios.create({
    baseURL: "/api",

    timeout: 10000,

    withCredentials: true,

    headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
    },
});

export default api;