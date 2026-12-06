import api from "./api";

export const getMajors = async () => {
    const response = await api.get("/majors");
    return response.data;
};
