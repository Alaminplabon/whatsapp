import mongoose, { Schema, Document } from 'mongoose';

export interface IMessageLog extends Document {
  phone: string;
  message: string;
  status: 'queued' | 'sent' | 'failed';
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

const MessageLogSchema = new Schema<IMessageLog>(
  {
    phone: { type: String, required: true, index: true },
    message: { type: String, required: true },
    status: {
      type: String,
      enum: ['queued', 'sent', 'failed'],
      default: 'queued',
    },
    error: { type: String },
  },
  { timestamps: true }
);

export const MessageLog = mongoose.model<IMessageLog>('MessageLog', MessageLogSchema);
