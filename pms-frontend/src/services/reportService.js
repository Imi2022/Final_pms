import axios from "axios";

const API_URL = "http://localhost:5000/api/reports";

export const getSummaryReport = async() => {
    const res = await axios.get(`${API_URL}/summary`);
    return res.data;
};

export const downloadReport = async() => {
    const res = await axios.get(`${API_URL}/download`, { responseType: "blob" });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "project_report.pdf");
    document.body.appendChild(link);
    link.click();
};