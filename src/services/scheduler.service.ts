import cron from 'node-cron';
import { WbApiService } from './wb-api.service.js';
import { TariffService } from './tariff.service.js';
import { GoogleSheetsService } from './google-sheets.service.js';
import { logger } from '#utils/logger.js';

export class SchedulerService {
    constructor(
        private wbApi: WbApiService,
        private tariffService: TariffService,
        private googleSheetsService?: GoogleSheetsService
    ) {}

    start(collectCron: string, timezone: string) {
        cron.schedule(collectCron, async () => {
            await this.collectTariffs();
        }, { timezone });

        logger.info(`Scheduler started: collecting tariffs with cron ${collectCron}`);
    }

    startExportScheduler(sheetIds: string[], exportCron: string, timezone: string) {
        if (!this.googleSheetsService || sheetIds.length === 0) {
            logger.info('Google Sheets export disabled');
            return;
        }

        const googleSheetsService = this.googleSheetsService;

        cron.schedule(exportCron, async () => {
            const today = new Date().toISOString().split('T')[0];

            try {
                const tariffs = await this.tariffService.getTariffsForExport(today);

                for (const sheetId of sheetIds) {
                    await googleSheetsService.updateSheet(sheetId, tariffs);
                }

                logger.info(`Exported tariffs to ${sheetIds.length} sheets`);
            } catch (error) {
                logger.error('Failed to export tariffs to Google Sheets', { error });
            }
        }, { timezone });

        logger.info(`Export scheduler started: exporting with cron ${exportCron}`);
    }

    private async collectTariffs(): Promise<void> {
        const today = new Date().toISOString().split('T')[0];

        try {
            const response = await this.wbApi.getBoxTariffs(today);
            const warehouses = response.response.data.warehouseList ?? [];

            for (const wh of warehouses) {
                await this.tariffService.upsertTariff({
                    warehouseName: wh.warehouseName,
                    geoName: wh.geoName,
                    tariffs: wh,
                    date: today
                });
            }

            logger.info(`Successfully collected tariffs for ${today}, warehouses: ${warehouses.length}`);
        } catch (error) {
            logger.error('Failed to collect tariffs', { error, date: today });
        }
    }
}
