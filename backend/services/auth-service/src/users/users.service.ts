import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { MongoServerError } from 'mongodb';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User, UserDocument } from './schemas/user.schema';
import { UserRole } from '../common/enums/user-role.enum';

export interface SanitizedUser {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    createdAt?: Date;
    updatedAt?: Date;
}

@Injectable()
export class UsersService {
    private readonly saltRounds = 10;

    constructor(@InjectModel(User.name) private readonly userModel: Model<UserDocument>) { }

    async create(dto: CreateUserDto): Promise<SanitizedUser> {
        const hash = await this.hashPassword(dto.password);
        try {
            const createdUser = await this.userModel.create({ ...dto, password: hash });
            return this.cleanDocument(createdUser.toObject());
        } catch (error) {
            if (error instanceof MongoServerError && error.code === 11000) {
                throw new ConflictException('Email already registered');
            }
            throw error;
        }
    }

    async findAll(pagination: PaginationQueryDto): Promise<{ data: SanitizedUser[]; total: number; page: number; limit: number; }> {
        const { page, limit } = pagination;
        const filter: FilterQuery<UserDocument> = {};
        const [data, total] = await Promise.all([
            this.userModel
                .find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean({ virtuals: true }),
            this.userModel.countDocuments(filter),
        ]);

        return {
            data: data.map((item) => this.cleanDocument(item)),
            total,
            page,
            limit,
        };
    }

    async findById(id: string): Promise<SanitizedUser> {
        const user = await this.userModel.findById(id).lean({ virtuals: true });
        if (!user) {
            throw new NotFoundException('User not found');
        }
        return this.cleanDocument(user);
    }

    async findByEmail(email: string) {
        return this.userModel.findOne({ email }).exec();
    }

    async update(id: string, dto: UpdateUserDto): Promise<SanitizedUser> {
        const { password, ...rest } = dto;
        try {
            const updated = await this.userModel
                .findByIdAndUpdate(id, rest, { new: true, runValidators: true })
                .lean({ virtuals: true });
            if (!updated) {
                throw new NotFoundException('User not found');
            }
            return this.cleanDocument(updated);
        } catch (error) {
            if (error instanceof MongoServerError && error.code === 11000) {
                throw new ConflictException('Email already registered');
            }
            throw error;
        }
    }

    async remove(id: string): Promise<SanitizedUser> {
        const deleted = await this.userModel.findByIdAndDelete(id).lean({ virtuals: true });
        if (!deleted) {
            throw new NotFoundException('User not found');
        }
        return this.cleanDocument(deleted);
    }

    async resetPassword(id: string, dto: ResetPasswordDto): Promise<SanitizedUser> {
        const hash = await this.hashPassword(dto.password);
        const updated = await this.userModel
            .findByIdAndUpdate(id, { password: hash }, { new: true })
            .lean({ virtuals: true });

        if (!updated) {
            throw new NotFoundException('User not found');
        }

        return this.cleanDocument(updated);
    }

    async validateCredentials(email: string, password: string): Promise<SanitizedUser | null> {
        const user = await this.userModel.findOne({ email }).exec();
        if (!user) {
            return null;
        }
        const passwordMatch = await bcrypt.compare(password, user.password);
        if (!passwordMatch) {
            return null;
        }
        return this.cleanDocument(user.toObject());
    }

    private async hashPassword(password: string) {
        return bcrypt.hash(password, this.saltRounds);
    }

    private cleanDocument(document: Record<string, any>): SanitizedUser {
        const { password, __v, _id, ...rest } = document;
        return {
            ...(rest as Omit<SanitizedUser, 'id'>),
            id: _id?.toString?.() ?? String(_id),
        };
    }
}
