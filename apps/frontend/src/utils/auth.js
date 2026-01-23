export const setToken = (token) => {
    localStorage.setItem("authToken", token);
};

export const getToken = () => {
    return localStorage.getItem("authToken");
};

export const setUserInfo = (user) => {
    localStorage.setItem("userInfo", JSON.stringify(user));
};

export const getUserInfo = () => {
    const userInfo = localStorage.getItem("userInfo");
    return userInfo ? JSON.parse(userInfo) : null;
};

export const getUserRole = () => {
    const userInfo = getUserInfo();
    // Ensures role is always lowercase and trimmed for routing consistency
    return userInfo?.role?.toLowerCase().trim() || null;
};

export const isAuthenticated = () => {
    return !!getToken();
};

export const logout = () => {
    // 🧹 Clears all authentication data
    localStorage.removeItem("authToken");
    localStorage.removeItem("userInfo");
    sessionStorage.removeItem("resetEmail"); 
    sessionStorage.removeItem("resetToken"); 
    // 🔥 CRITICAL FIX: Hard redirect to properly reset the React router/state
    window.location.replace("/login"); 
};