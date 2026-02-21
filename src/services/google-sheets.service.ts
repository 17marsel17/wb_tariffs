import { google } from 'googleapis';
import { logger } from '#utils/logger.js';

export class GoogleSheetsService {
    private sheets: ReturnType<typeof google.sheets>;

    constructor(credentials: any) {
        const auth = new google.auth.GoogleAuth({
            credentials,
            scopes: ['https://www.googleapis.com/auth/spreadsheets'],
        });
        this.sheets = google.sheets({ version: 'v4', auth });
    }

    async updateSheet(spreadsheetId: string, tariffs: any[], range = 'stocks_coefs!A2:Z'): Promise<void> {
        try {
            const headers = [
                'Склад', 'Округ', 'Дата',
                'Доставка база', 'Доставка коэф %', 'Доставка литр',
                'FBS база', 'FBS коэф %', 'FBS литр',
                'Хранение база', 'Хранение коэф %', 'Хранение литр',
                'Обновлено'
            ];

            const rows = tariffs.map(t => [
                t.warehouseName,
                t.geoName,
                t.date,
                t.boxDeliveryBase,
                t.boxDeliveryCoef,
                t.boxDeliveryLiter,
                t.boxDeliveryMarketplaceBase,
                t.boxDeliveryMarketplaceCoef,
                t.boxDeliveryMarketplaceLiter,
                t.boxStorageBase,
                t.boxStorageCoef,
                t.boxStorageLiter,
                t.fetchedAt ? new Date(t.fetchedAt).toISOString() : ''
            ]);

            await this.sheets.spreadsheets.values.clear({
                spreadsheetId,
                range: 'stocks_coefs!A2:Z1000'
            });

            await this.sheets.spreadsheets.values.update({
                spreadsheetId,
                range: 'stocks_coefs!A2',
                valueInputOption: 'USER_ENTERED',
                requestBody: {
                    values: [headers, ...rows]
                }
            });

            logger.info(`Successfully updated sheet: ${spreadsheetId}`);
        } catch (error) {
            logger.error('Failed to update Google Sheet', { error, spreadsheetId });
            throw error;
        }
    }
}
