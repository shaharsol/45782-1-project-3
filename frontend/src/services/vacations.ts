import axios from "axios";
import { Vacation, VacationDraft } from "../models/Vacation";
import { getToken } from "../utils/auth";

class VacationsService {
    private getHeaders() {
        const token = getToken();
        return token ? { Authorization: `Bearer ${token}` } : {};
    }

    async getAll(): Promise<Vacation[]> {
        const response = await axios.get<Vacation[]>(
            `${import.meta.env.VITE_REST_SERVER_URL}/vacations`,
            { headers: this.getHeaders() }
        );
        return response.data;
    }

    async getById(id: number): Promise<Vacation> {
        const response = await axios.get<Vacation>(
            `${import.meta.env.VITE_REST_SERVER_URL}/vacations/${id}`,
            { headers: this.getHeaders() }
        );
        return response.data;
    }

    async create(draft: VacationDraft, imageFile?: File): Promise<Vacation> {
        const formData = new FormData();
        formData.append('destination', draft.destination);
        formData.append('description', draft.description);
        formData.append('startDate', draft.startDate);
        formData.append('endDate', draft.endDate);
        formData.append('price', draft.price.toString());
        
        if (imageFile) {
            formData.append('image', imageFile);
        }

        const response = await axios.post<Vacation>(
            `${import.meta.env.VITE_REST_SERVER_URL}/vacations`,
            formData,
            { 
                headers: {
                    ...this.getHeaders(),
                    'Content-Type': 'multipart/form-data'
                }
            }
        );
        return response.data;
    }

    async update(id: number, draft: Partial<VacationDraft>, imageFile?: File): Promise<Vacation> {
        const formData = new FormData();
        
        if (draft.destination) formData.append('destination', draft.destination);
        if (draft.description) formData.append('description', draft.description);
        if (draft.startDate) formData.append('startDate', draft.startDate);
        if (draft.endDate) formData.append('endDate', draft.endDate);
        if (draft.price !== undefined) formData.append('price', draft.price.toString());
        
        if (imageFile) {
            formData.append('image', imageFile);
        }

        const response = await axios.put<Vacation>(
            `${import.meta.env.VITE_REST_SERVER_URL}/vacations/${id}`,
            formData,
            { 
                headers: {
                    ...this.getHeaders(),
                    'Content-Type': 'multipart/form-data'
                }
            }
        );
        return response.data;
    }

    async delete(id: number): Promise<void> {
        await axios.delete(
            `${import.meta.env.VITE_REST_SERVER_URL}/vacations/${id}`,
            { headers: this.getHeaders() }
        );
    }

    async follow(vacationId: number): Promise<void> {
        await axios.post(
            `${import.meta.env.VITE_REST_SERVER_URL}/followers/${vacationId}`,
            {},
            { headers: this.getHeaders() }
        );
    }

    async unfollow(vacationId: number): Promise<void> {
        await axios.delete(
            `${import.meta.env.VITE_REST_SERVER_URL}/followers/${vacationId}`,
            { headers: this.getHeaders() }
        );
    }
}

export default new VacationsService();

