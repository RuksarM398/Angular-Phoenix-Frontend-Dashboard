const token = "Token "+localStorage.getItem("token");
const userId = localStorage.getItem("uxp");

export const environment = {
    production: false,
    // baseUrl: 'https://api.phoenix-app.io/api',
    // baseUrl: 'https://api.stage.phoenix-app.io/api',
    // baseUrl: 'http://localhost:8001/api',
    baseUrl: 'http://127.0.0.1:8000/api',
    baseAuthUrl: '',
    token: token,
    userId: userId
};