import mongoose, { Schema, Document } from 'mongoose';

export interface IWhatsappSession extends Document {
  sessionId: string;
  sessionData: Record<string, unknown>;
  status: 'connected' | 'disconnected' | 'connecting';
  lastConnectedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const WhatsappSessionSchema = new Schema<IWhatsappSession>(
  {
    sessionId: { type: String, required: true, unique: true, default: 'default' },
    sessionData: { type: Schema.Types.Mixed, required: true },
    status: {
      type: String,
      enum: ['connected', 'disconnected', 'connecting'],
      default: 'disconnected',
    },
    lastConnectedAt: { type: Date },
  },
  { timestamps: true }
);

export const WhatsappSession = mongoose.model<IWhatsappSession>(
  'WhatsappSession',
  WhatsappSessionSchema
);
