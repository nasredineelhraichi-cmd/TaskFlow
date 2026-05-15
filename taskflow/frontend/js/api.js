const API_URL = "/api";

// Configure Axios
axios.defaults.baseURL = API_URL;

// Auto-attach JWT
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401
axios.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      location.reload();
    }
    return Promise.reject(err);
  }
);
