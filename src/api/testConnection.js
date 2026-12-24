import api from "./axiosConfig";

export const testBackendConnection = async () => {
  try {
    const response = await api.get("/events");

    console.log("Backend connection successful!");
    console.log("Events:", response.data);

    return response.data;
  } catch (error) {
    console.error("Backend connection failed:", error);

    throw error;
  }
};
