import mongoose from 'mongoose';
import { ENV } from './env.js';
import { logger } from '../utils/logger.js';

interface DatabaseConnectionStatus {
  isConnected: boolean;
  host?: string;
  name?: string;
  readyState: number;
}

export class Database {
  private static instance: Database;
  private isConnecting: boolean = false;

  private constructor() {}

  public static getInstance(): Database {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }

  public async connect(): Promise<boolean> {
    if (mongoose.connection.readyState === 1) {
      logger.info('MongoDB is already connected.');
      return true;
    }

    if (this.isConnecting) {
      logger.warn('MongoDB connection attempt already in progress.');
      return false;
    }

    this.isConnecting = true;

    try {
      mongoose.connection.on('connected', () => {
        logger.info('MongoDB connection established successfully.');
      });

      mongoose.connection.on('error', (err) => {
        logger.error('MongoDB connection error:', { error: err.message });
      });

      mongoose.connection.on('disconnected', () => {
        logger.warn('MongoDB disconnected.');
      });

      // Configure mongoose connection options
      const connectionOptions: mongoose.ConnectOptions = {
        autoIndex: ENV.NODE_ENV !== 'production',
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      };

      await mongoose.connect(ENV.MONGODB_URI, connectionOptions);
      this.isConnecting = false;
      return true;
    } catch (error) {
      this.isConnecting = false;
      const errorMessage = error instanceof Error ? error.message : 'Unknown database connection error';
      logger.error('Failed to connect to MongoDB:', { error: errorMessage });
      return false;
    }
  }

  public async disconnect(): Promise<void> {
    try {
      await mongoose.disconnect();
      logger.info('MongoDB disconnected gracefully.');
    } catch (error) {
      logger.error('Error during MongoDB disconnect:', { error });
    }
  }

  public getStatus(): DatabaseConnectionStatus {
    const readyState = mongoose.connection.readyState;
    return {
      isConnected: readyState === 1,
      host: mongoose.connection.host || undefined,
      name: mongoose.connection.name || undefined,
      readyState,
    };
  }
}

export const database = Database.getInstance();
