import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import { DatasetAnalysis, FileMetadata } from '../interfaces/dataset-analysis.interface';

@Schema({ timestamps: true })
export class Dataset {
    @Prop({ required: true, trim: true })
    name!: string;

    @Prop({ trim: true })
    description?: string;

    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
    owner!: MongooseSchema.Types.ObjectId;

    @Prop({ type: [MongooseSchema.Types.Mixed], default: [] })
    preview!: Record<string, unknown>[];

    @Prop({ type: MongooseSchema.Types.Mixed, default: null })
    analysis?: DatasetAnalysis | null;

    @Prop({ type: MongooseSchema.Types.Mixed, default: null })
    fileMetadata?: FileMetadata | null;
}

export type DatasetDocument = HydratedDocument<Dataset>;

export const DatasetSchema = SchemaFactory.createForClass(Dataset);

DatasetSchema.set('toJSON', {
    transform: (_doc, ret: any) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
    },
});
