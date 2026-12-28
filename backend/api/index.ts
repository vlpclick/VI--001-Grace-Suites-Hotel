import type { IncomingMessage, ServerResponse } from 'node:http';
import app from '../src/app';
import { connectDatabase } from '../src/config/database';

let databaseInitialization: Promise<void> | undefined;

async function ensureDatabaseConnection(): Promise<void> {
  if (!databaseInitialization) {
    databaseInitialization = connectDatabase().catch((error) => {
      databaseInitialization = undefined;
      throw error;
    });
  }

  await databaseInitialization;
}

export default async function handler(
  request: IncomingMessage,
  response: ServerResponse,
): Promise<void> {
  try {
    await ensureDatabaseConnection();
    app(request, response);
  } catch (error) {
    console.error('[VERCEL_BACKEND]', error);
    response.statusCode = 500;
    response.setHeader('Content-Type', 'application/json');
    response.end(
      JSON.stringify({
        success: false,
        statusCode: 500,
        message: 'Backend initialization failed.',
        data: null,
      }),
    );
  }
}
