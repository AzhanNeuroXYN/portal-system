import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export enum AuditAction {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  LOGIN = 'LOGIN',
  SYSTEM_ACTION = 'SYSTEM_ACTION',
}

export interface IAuditLog extends Document {
  _id: Types.ObjectId;
  universityId: Types.ObjectId;
  actorId: Types.ObjectId;
  action: AuditAction;
  targetEntity: string;
  targetId?: Types.ObjectId;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    universityId: {
      type: Schema.Types.ObjectId,
      ref: 'University',
      required: [true, 'University reference is required'],
      index: true,
    },
    actorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Actor reference is required'],
      index: true,
    },
    action: {
      type: String,
      enum: Object.values(AuditAction),
      required: [true, 'Audit action is required'],
      index: true,
    },
    targetEntity: {
      type: String,
      required: [true, 'Target entity is required'],
      trim: true,
      index: true,
    },
    targetId: {
      type: Schema.Types.ObjectId,
      required: false,
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: any) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

AuditLogSchema.index({ universityId: 1, createdAt: -1 });
AuditLogSchema.index({ universityId: 1, action: 1 });
AuditLogSchema.index({ universityId: 1, targetEntity: 1 });
AuditLogSchema.index({ actorId: 1, createdAt: -1 });

export const AuditLog: Model<IAuditLog> =
  mongoose.models.AuditLog || mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);
