import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ConfigService } from '@nestjs/config';
import { Model, Types } from 'mongoose';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { Dataset, DatasetDocument } from './schemas/dataset.schema';
import { CreateDatasetDto } from './dto/create-dataset.dto';
import { UpdateDatasetDto } from './dto/update-dataset.dto';
import { analyzeDataset } from './utils/dataset-analysis.util';
import { FileMetadata } from './interfaces/dataset-analysis.interface';

@Injectable()
export class DatasetsService {
    private readonly previewLimit: number;

    constructor(
        @InjectModel(Dataset.name) private readonly datasetModel: Model<DatasetDocument>,
        private readonly configService: ConfigService,
    ) {
        this.previewLimit = this.configService.get<number>('FILE_PREVIEW_LIMIT') ?? 50;
    }

    async create(ownerId: string, dto: CreateDatasetDto) {
        const created = await this.datasetModel.create({ ...dto, owner: new Types.ObjectId(ownerId) });
        return this.cleanDocument(created.toObject());
    }

    async findAll(ownerId: string, pagination: PaginationQueryDto) {
        const { page, limit } = pagination;
        const filter = { owner: new Types.ObjectId(ownerId) };

        const [data, total] = await Promise.all([
            this.datasetModel
                .find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean({ virtuals: true }),
            this.datasetModel.countDocuments(filter),
        ]);

        return {
            data: data.map((item) => this.cleanDocument(item)),
            total,
            page,
            limit,
        };
    }

    async findOne(ownerId: string, id: string) {
        const dataset = await this.datasetModel.findById(id).lean({ virtuals: true });
        if (!dataset) {
            throw new NotFoundException('Dataset not found');
        }
        this.ensureOwnership(dataset.owner, ownerId);
        return this.cleanDocument(dataset);
    }

    async update(ownerId: string, id: string, dto: UpdateDatasetDto) {
        const dataset = await this.datasetModel
            .findOneAndUpdate({ _id: id, owner: new Types.ObjectId(ownerId) }, dto, {
                new: true,
                runValidators: true,
            })
            .lean({ virtuals: true });

        if (!dataset) {
            throw new NotFoundException('Dataset not found');
        }

        return this.cleanDocument(dataset);
    }

    async remove(ownerId: string, id: string) {
        const dataset = await this.datasetModel
            .findOneAndDelete({ _id: id, owner: new Types.ObjectId(ownerId) })
            .lean({ virtuals: true });

        if (!dataset) {
            throw new NotFoundException('Dataset not found');
        }

        return this.cleanDocument(dataset);
    }

    async upload(ownerId: string, id: string, file?: Express.Multer.File) {
        if (!file) {
            throw new BadRequestException('No file provided');
        }

        const dataset = await this.datasetModel.findById(id);
        if (!dataset) {
            throw new NotFoundException('Dataset not found');
        }
        this.ensureOwnership(dataset.owner, ownerId);

        const rows = this.parseRows(file);
        const preview = rows.slice(0, this.previewLimit);
        const analysis = analyzeDataset(rows);
        const fileMetadata: FileMetadata = {
            originalName: file.originalname,
            mimeType: file.mimetype,
            size: file.size,
            uploadedAt: new Date(),
        };

        dataset.preview = preview;
        dataset.analysis = analysis;
        dataset.fileMetadata = fileMetadata;

        await dataset.save();
        return this.cleanDocument(dataset.toObject());
    }

    async getPreview(ownerId: string, id: string) {
        const dataset = await this.datasetModel.findById(id).lean({ virtuals: true });
        if (!dataset) {
            throw new NotFoundException('Dataset not found');
        }
        this.ensureOwnership(dataset.owner, ownerId);
        return {
            preview: dataset.preview ?? [],
            analysis: dataset.analysis ?? null,
            fileMetadata: dataset.fileMetadata ?? null,
        };
    }

    private ensureOwnership(owner: Types.ObjectId | string | { toString(): string } | null | undefined, userId: string) {
        const ownerId = owner ? owner.toString() : null;
        if (!ownerId || ownerId !== userId) {
            throw new ForbiddenException('You do not have access to this dataset');
        }
    }

    private parseRows(file: Express.Multer.File) {
        const extension = file.originalname.split('.').pop()?.toLowerCase();

        if (extension === 'csv' || extension === 'tsv') {
            const delimiter = extension === 'tsv' ? '\t' : ',';
            const parsed = Papa.parse(file.buffer.toString('utf8'), {
                header: true,
                skipEmptyLines: true,
                delimiter,
                dynamicTyping: true,
            });

            if (parsed.errors.length) {
                throw new BadRequestException(`CSV parsing error: ${parsed.errors[0]?.message}`);
            }

            return parsed.data as Record<string, unknown>[];
        }

        if (extension === 'xlsx' || extension === 'xls') {
            const workbook = XLSX.read(file.buffer, { type: 'buffer' });
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, {
                defval: null,
                raw: false,
            });
            return json;
        }

        throw new BadRequestException('Unsupported file format. Use CSV or XLSX.');
    }

    private cleanDocument(document: Record<string, any>) {
        const { _id, __v, ...rest } = document;
        return { ...rest, id: _id?.toString?.() ?? _id };
    }
}
