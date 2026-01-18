import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import { DashboardWidget } from '../interfaces/dashboard-widget.interface';

@Schema({ timestamps: true })
export class Dashboard {
    @Prop({ required: true, trim: true })
    title!: string;

    @Prop({ trim: true })
    description?: string;

    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
    owner!: MongooseSchema.Types.ObjectId;

    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Dataset', required: true })
    dataset!: MongooseSchema.Types.ObjectId;

    @Prop({ type: [MongooseSchema.Types.Mixed], default: [] })
    widgets!: DashboardWidget[];
}

export type DashboardDocument = HydratedDocument<Dashboard>;

export const DashboardSchema = SchemaFactory.createForClass(Dashboard);

DashboardSchema.set('toJSON', {
    transform: (_doc, ret: any) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
    },
});
