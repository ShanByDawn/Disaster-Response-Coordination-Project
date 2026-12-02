import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const apiClient = axios.create({ baseURL: API_URL });

export async function apiRequest(path, { method = "GET", body, token } = {}) {
  try {
    const response = await apiClient.request({
      url: path,
      method,
      data: body,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });

    return response.data;
  } catch (error) {
    if (!axios.isAxiosError(error)) {
      throw error;
    }

    if (!error.response) {
      throw new Error("Unable to reach the API. Check that the backend is running.");
    }

    throw new Error(
      error.response.data?.message ||
        `Request failed (${error.response.status}).`,
    );
  }
}
