import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:3001",
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const isLoginRequest = error.config?.url?.includes("/auth/login");
        const isAssessmentEntry = error.config?.url?.includes("/enter");
        const isPublicInfo = error.config?.url?.includes("/public-info");

        const isMeRequest = error.config?.url?.includes("/auth/me");

        if (error.response?.status === 401 && !isLoginRequest && !isAssessmentEntry && !isPublicInfo && !isMeRequest) {
            localStorage.removeItem("token");
            // Only redirect if we are not already at the login page (optional, but good) 
            // OR simply rely on !isLoginRequest to avoid loop during login failure
            if (typeof window !== "undefined") {
                window.location.href = "/auth/login";
            }
        }
        return Promise.reject(error);
    }
);

export default api;
