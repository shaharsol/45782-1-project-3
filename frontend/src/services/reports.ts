import axios from "axios";
import { Vacation } from "../models/Vacation";
import { getToken } from "../utils/auth";

class ReportsService {
    private getHeaders() {
        const token = getToken();
        return token ? { Authorization: `Bearer ${token}` } : {};
    }

    async getVacationsReport(): Promise<Vacation[]> {
        const response = await axios.get<Vacation[]>(
            `${import.meta.env.VITE_REST_SERVER_URL}/reports`,
            { headers: this.getHeaders() }
        );
        return response.data;
    }

    async downloadCSV(): Promise<void> {
        const response = await axios.get(
            `${import.meta.env.VITE_REST_SERVER_URL}/reports/csv`,
            { 
                headers: this.getHeaders(),
                responseType: 'blob'
            }
        );

        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'vacations_report.csv');
        document.body.appendChild(link);
        link.click();
        link.remove();
    }
}

export default new ReportsService();

