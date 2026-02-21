import knex from '#postgres/knex.js';
import { WbApiService } from '#services/wb-api.service.js';
import { TariffService } from '#services/tariff.service.js';
import { GoogleSheetsService } from '#services/google-sheets.service.js';
import { SchedulerService } from '#services/scheduler.service.js';
import { logger } from '#utils/logger.js';
import env from '#config/env/env.js';
import { readFileSync, existsSync } from 'fs';

async function bootstrap() {
    try {
        await knex.migrate.latest();
        logger.info('Database migrations applied');

        const wbApi = new WbApiService(env.WB_API_KEY, env.WB_API_BASE);
        const tariffService = new TariffService(knex);

        let googleSheets: GoogleSheetsService | undefined;
        if (env.GOOGLE_CREDENTIALS_PATH && existsSync(env.GOOGLE_CREDENTIALS_PATH)) {
            try {
                const credentials = JSON.parse(readFileSync(env.GOOGLE_CREDENTIALS_PATH, 'utf-8'));
                googleSheets = new GoogleSheetsService(credentials);
                logger.info('Google Sheets service initialized');
            } catch (error) {
                logger.warn('Failed to initialize Google Sheets service', { error });
            }
        } else {
            logger.info('Google Sheets disabled: credentials file not found');
        }

        const scheduler = new SchedulerService(wbApi, tariffService, googleSheets);
        scheduler.start(env.COLLECT_CRON, env.TZ);

        if (env.GOOGLE_SHEETS_IDS.length > 0 && googleSheets) {
            scheduler.startExportScheduler(env.GOOGLE_SHEETS_IDS, env.EXPORT_CRON, env.TZ);
        }

        logger.info('Application started successfully');
    } catch (error) {
        logger.error('Failed to start application', { error });
        process.exit(1);
    }
}

bootstrap();