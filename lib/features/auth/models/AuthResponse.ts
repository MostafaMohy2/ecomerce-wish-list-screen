
export default interface AuthResponse {
    message?: string;
    statusMsg?: string;
    user?: User;
    token?: string;
}

export interface User {
    name?: string;
    email?: string;
    role?: string;
}