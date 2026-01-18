export type UserRole = 'admin' | 'analyst';

export interface CurrentUser {
    id: string;
    email: string;
    name: string;
    role: UserRole;
}
