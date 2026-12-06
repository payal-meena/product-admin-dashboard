import api from '../axios';

export interface LoginResponse {
    id: number;
    username: string;
    email: string;
    firstName: string;
    lastName: string;
    accessToken: string;
}

export const loginUser = async (username: string, password: string): Promise<LoginResponse> => {
    const { data } = await api.post<LoginResponse>('/auth/login' , {
        username,
        password,
        expiresInMins: 60,
    });
    return data;
};