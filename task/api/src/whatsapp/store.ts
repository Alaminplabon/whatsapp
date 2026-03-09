import { WhatsappSession } from '../models/WhatsappSession';
import { logger } from '../utils/logger';
import type { AuthenticationCreds, SignalDataTypeMap } from '@whiskeysockets/baileys';
import { proto } from '@whiskeysockets/baileys';
import { initAuthCreds, BufferJSON } from '@whiskeysockets/baileys';

const SESSION_ID = 'default';

export async function useMongoDBAuthState() {
  const writeData = async (data: unknown, key: string) => {
    const serialized = JSON.parse(JSON.stringify(data, BufferJSON.replacer));
    await WhatsappSession.updateOne(
      { sessionId: `${SESSION_ID}-${key}` },
      {
        sessionId: `${SESSION_ID}-${key}`,
        sessionData: serialized,
        status: 'connected',
        lastConnectedAt: new Date(),
      },
      { upsert: true }
    );
  };

  const readData = async (key: string): Promise<unknown | null> => {
    const doc = await WhatsappSession.findOne({ sessionId: `${SESSION_ID}-${key}` });
    if (!doc) return null;
    return JSON.parse(JSON.stringify(doc.sessionData), BufferJSON.reviver);
  };

  const removeData = async (key: string) => {
    await WhatsappSession.deleteOne({ sessionId: `${SESSION_ID}-${key}` });
  };

  const creds: AuthenticationCreds = ((await readData('creds')) as AuthenticationCreds) || initAuthCreds();

  return {
    state: {
      creds,
      keys: {
        get: async <T extends keyof SignalDataTypeMap>(
          type: T,
          ids: string[]
        ): Promise<Record<string, SignalDataTypeMap[T]>> => {
          const data: Record<string, SignalDataTypeMap[T]> = {};
          await Promise.all(
            ids.map(async (id) => {
              let value = await readData(`${type}-${id}`);
              if (type === 'app-state-sync-key' && value) {
                value = proto.Message.AppStateSyncKeyData.fromObject(value as Record<string, unknown>);
              }
              data[id] = value as SignalDataTypeMap[T];
            })
          );
          return data;
        },
        set: async (data: Record<string, Record<string, unknown | null>>) => {
          const tasks: Promise<void>[] = [];
          for (const category in data) {
            for (const id in data[category]) {
              const value = data[category][id];
              const key = `${category}-${id}`;
              tasks.push(value ? writeData(value, key) : removeData(key));
            }
          }
          await Promise.all(tasks);
        },
      },
    },
    saveCreds: () => writeData(creds, 'creds'),
  };
}

export async function clearSession(): Promise<void> {
  await WhatsappSession.deleteMany({});
  logger.info('WhatsApp session cleared from MongoDB');
}
