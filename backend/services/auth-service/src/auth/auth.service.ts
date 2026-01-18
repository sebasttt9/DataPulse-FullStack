import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from '../common/enums/user-role.enum';
import { UsersService, SanitizedUser } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';

@Injectable()
export class AuthService {
    constructor(private readonly usersService: UsersService, private readonly jwtService: JwtService) { }

    async register(dto: RegisterDto) {
        const user = await this.usersService.create({ ...dto, role: dto.role ?? UserRole.ANALYST });
        return this.buildAuthResponse(user);
    }

    async login(dto: LoginDto) {
        const user = await this.usersService.validateCredentials(dto.email, dto.password);
        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        return this.buildAuthResponse(user);
    }

    private async buildAuthResponse(user: SanitizedUser) {
        const payload: JwtPayload = {
            sub: user.id,
            email: user.email,
            role: user.role,
            name: user.name,
        };

        const accessToken = await this.jwtService.signAsync(payload);

        return {
            accessToken,
            user,
        };
    }
}
