import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { DatasetsService } from '../datasets/datasets.service';
import { Dashboard, DashboardDocument } from './schemas/dashboard.schema';
import { CreateDashboardDto } from './dto/create-dashboard.dto';
import { UpdateDashboardDto } from './dto/update-dashboard.dto';

@Injectable()
export class DashboardsService {
    constructor(
        @InjectModel(Dashboard.name) private readonly dashboardModel: Model<DashboardDocument>,
        private readonly datasetsService: DatasetsService,
    ) { }

    async create(ownerId: string, dto: CreateDashboardDto) {
        await this.datasetsService.findOne(ownerId, dto.datasetId);

        const created = await this.dashboardModel.create({
            title: dto.title,
            description: dto.description,
            owner: new Types.ObjectId(ownerId),
            dataset: new Types.ObjectId(dto.datasetId),
            widgets: dto.widgets,
        });

        return this.clean(created.toObject());
    }

    async findAll(ownerId: string, pagination: PaginationQueryDto) {
        const { page, limit } = pagination;
        const filter = { owner: new Types.ObjectId(ownerId) };

        const [data, total] = await Promise.all([
            this.dashboardModel
                .find(filter)
                .sort({ updatedAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .populate('dataset')
                .lean({ virtuals: true }),
            this.dashboardModel.countDocuments(filter),
        ]);

        return {
            data: data.map((item) => this.clean(item)),
            total,
            page,
            limit,
        };
    }

    async findOne(ownerId: string, id: string) {
        const dashboard = await this.dashboardModel.findById(id).populate('dataset').lean({ virtuals: true });
        if (!dashboard) {
            throw new NotFoundException('Dashboard not found');
        }
        this.ensureOwnership(dashboard.owner, ownerId);
        return this.clean(dashboard);
    }

    async update(ownerId: string, id: string, dto: UpdateDashboardDto) {
        const dashboard = await this.dashboardModel.findById(id);
        if (!dashboard) {
            throw new NotFoundException('Dashboard not found');
        }
        this.ensureOwnership(dashboard.owner, ownerId);

        if (dto.datasetId) {
            await this.datasetsService.findOne(ownerId, dto.datasetId);
            dashboard.dataset = new Types.ObjectId(dto.datasetId) as unknown as typeof dashboard.dataset;
        }

        if (dto.title !== undefined) {
            dashboard.title = dto.title;
        }

        if (dto.description !== undefined) {
            dashboard.description = dto.description;
        }

        if (dto.widgets !== undefined) {
            dashboard.widgets = dto.widgets;
        }

        await dashboard.save();
        const populated = await dashboard.populate('dataset');
        return this.clean(populated.toObject());
    }

    async remove(ownerId: string, id: string) {
        const dashboard = await this.dashboardModel.findById(id);
        if (!dashboard) {
            throw new NotFoundException('Dashboard not found');
        }
        this.ensureOwnership(dashboard.owner, ownerId);
        await dashboard.deleteOne();
        return { id };
    }

    private ensureOwnership(owner: Types.ObjectId | string | { toString(): string } | null | undefined, userId: string) {
        const ownerId = owner ? owner.toString() : null;
        if (!ownerId || ownerId !== userId) {
            throw new ForbiddenException('You do not have access to this dashboard');
        }
    }

    private clean(document: Record<string, any>) {
        const { _id, __v, ...rest } = document;
        return { ...rest, id: _id?.toString?.() ?? _id };
    }
}
