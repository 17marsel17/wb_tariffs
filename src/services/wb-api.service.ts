import axios, { AxiosInstance } from 'axios';
import { WBTariffsBoxResponse } from '#types/wb-api.js';
import { logger } from '#utils/logger.js';

export class WbApiService {
    private client: AxiosInstance;

    constructor(apiKey: string, baseURL: string) {
        this.client = axios.create({
            baseURL,
            headers: {
                'Authorization': apiKey,
            },
            timeout: 15000,
        });
    }

    async getBoxTariffs(date: string): Promise<WBTariffsBoxResponse> {
        try {
            const response = await this.client.get<WBTariffsBoxResponse>('/api/v1/tariffs/box', {
                params: { date }
            });
            return response.data;
        } catch (error) {
            logger.error('Failed to fetch WB tariffs', { error, date });
            throw error;
        }
    }
}
