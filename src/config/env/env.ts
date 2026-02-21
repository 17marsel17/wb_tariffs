import dotenv from "dotenv";
import { z } from "zod";
dotenv.config();

const envSchema = z.object({
    NODE_ENV: z.union([z.undefined(), z.enum(["development", "production"])]),
    POSTGRES_HOST: z.union([z.undefined(), z.string()]),
    POSTGRES_PORT: z
        .string()
        .regex(/^[0-9]+$/)
        .transform((value) => parseInt(value)),
    POSTGRES_DB: z.string(),
    POSTGRES_USER: z.string(),
    POSTGRES_PASSWORD: z.string(),
    APP_PORT: z.union([
        z.undefined(),
        z
            .string()
            .regex(/^[0-9]+$/)
            .transform((value) => parseInt(value)),
    ]),
    
    // Wildberries API
    WB_API_KEY: z.string(),
    WB_API_BASE: z.string().default("https://common-api.wildberries.ru"),
    
    // Google Sheets
    GOOGLE_CREDENTIALS_PATH: z.string().optional(),
    GOOGLE_SHEETS_IDS: z.string().transform((val) => val ? val.split(',').map(s => s.trim()).filter(Boolean) : []).default(""),
    
    // Scheduler
    COLLECT_CRON: z.string().default("0 * * * *"),
    EXPORT_CRON: z.string().default("*/30 * * * *"),
    TZ: z.string().default("Europe/Moscow"),
});

const env = envSchema.parse({
    POSTGRES_HOST: process.env.POSTGRES_HOST,
    POSTGRES_PORT: process.env.POSTGRES_PORT,
    POSTGRES_DB: process.env.POSTGRES_DB,
    POSTGRES_USER: process.env.POSTGRES_USER,
    POSTGRES_PASSWORD: process.env.POSTGRES_PASSWORD,
    NODE_ENV: process.env.NODE_ENV,
    APP_PORT: process.env.APP_PORT,
    WB_API_KEY: process.env.WB_API_KEY,
    WB_API_BASE: process.env.WB_API_BASE,
    GOOGLE_CREDENTIALS_PATH: process.env.GOOGLE_CREDENTIALS_PATH,
    GOOGLE_SHEETS_IDS: process.env.GOOGLE_SHEETS_IDS,
    COLLECT_CRON: process.env.COLLECT_CRON,
    EXPORT_CRON: process.env.EXPORT_CRON,
    TZ: process.env.TZ,
});

export default env;
