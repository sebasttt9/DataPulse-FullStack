import { Request } from 'express';
import { UserRole } from '../enums/user-role.enum';

export interface RequestUser {
    id: string;
    email: string;
    role: UserRole;
    name?: string;
}

export interface RequestWithUser extends Request {
    user: RequestUser;
}
