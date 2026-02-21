import { Knex } from 'knex';
import { TariffRecord } from '#types/tariff.js';
import { WarehouseBoxRates } from '#types/wb-api.js';
import { parseRuDecimal } from '#utils/parse-utils.js';

export class TariffService {
    constructor(private knex: Knex) {}

    async upsertTariff(params: {
        warehouseName: string;
        geoName: string;
        tariffs: WarehouseBoxRates;
        date: string;
    }): Promise<void> {
        await this.knex.transaction(async (trx) => {
            const [warehouse] = await trx('warehouses')
                .insert({
                    warehouse_name: params.warehouseName,
                    geo_name: params.geoName
                })
                .onConflict('warehouse_name')
                .merge({ geo_name: params.geoName, updated_at: trx.fn.now() })
                .returning('*');

            const warehouseId = warehouse.id;
            const date = params.date;

            await trx('box_delivery')
                .insert({
                    warehouse_id: warehouseId,
                    date,
                    base: parseRuDecimal(params.tariffs.boxDeliveryBase),
                    coef: parseRuDecimal(params.tariffs.boxDeliveryCoefExpr),
                    liter: parseRuDecimal(params.tariffs.boxDeliveryLiter),
                })
                .onConflict(['warehouse_id', 'date'])
                .merge({
                    base: parseRuDecimal(params.tariffs.boxDeliveryBase),
                    coef: parseRuDecimal(params.tariffs.boxDeliveryCoefExpr),
                    liter: parseRuDecimal(params.tariffs.boxDeliveryLiter),
                    fetched_at: trx.fn.now()
                });

            await trx('box_delivery_marketplace')
                .insert({
                    warehouse_id: warehouseId,
                    date,
                    base: parseRuDecimal(params.tariffs.boxDeliveryMarketplaceBase),
                    coef: parseRuDecimal(params.tariffs.boxDeliveryMarketplaceCoefExpr),
                    liter: parseRuDecimal(params.tariffs.boxDeliveryMarketplaceLiter),
                })
                .onConflict(['warehouse_id', 'date'])
                .merge({
                    base: parseRuDecimal(params.tariffs.boxDeliveryMarketplaceBase),
                    coef: parseRuDecimal(params.tariffs.boxDeliveryMarketplaceCoefExpr),
                    liter: parseRuDecimal(params.tariffs.boxDeliveryMarketplaceLiter),
                    fetched_at: trx.fn.now()
                });

            await trx('box_storage')
                .insert({
                    warehouse_id: warehouseId,
                    date,
                    base: parseRuDecimal(params.tariffs.boxStorageBase),
                    coef: parseRuDecimal(params.tariffs.boxStorageCoefExpr),
                    liter: parseRuDecimal(params.tariffs.boxStorageLiter),
                })
                .onConflict(['warehouse_id', 'date'])
                .merge({
                    base: parseRuDecimal(params.tariffs.boxStorageBase),
                    coef: parseRuDecimal(params.tariffs.boxStorageCoefExpr),
                    liter: parseRuDecimal(params.tariffs.boxStorageLiter),
                    fetched_at: trx.fn.now()
                });
        });
    }

    async getTariffsForExport(date: string): Promise<TariffRecord[]> {
        const knex = this.knex;
        return knex('warehouses as w')
            .leftJoin('box_delivery as bd', function() {
                this.on('bd.warehouse_id', '=', 'w.id')
                    .andOn('bd.date', '=', knex.raw('?', [date]));
            })
            .leftJoin('box_delivery_marketplace as bdm', function() {
                this.on('bdm.warehouse_id', '=', 'w.id')
                    .andOn('bdm.date', '=', knex.raw('?', [date]));
            })
            .leftJoin('box_storage as bs', function() {
                this.on('bs.warehouse_id', '=', 'w.id')
                    .andOn('bs.date', '=', knex.raw('?', [date]));
            })
            .select([
                'w.warehouse_name as warehouseName',
                'w.geo_name as geoName',
                knex.raw('? as date', [date]),
                'bd.base as boxDeliveryBase',
                'bd.coef as boxDeliveryCoef',
                'bd.liter as boxDeliveryLiter',
                'bdm.base as boxDeliveryMarketplaceBase',
                'bdm.coef as boxDeliveryMarketplaceCoef',
                'bdm.liter as boxDeliveryMarketplaceLiter',
                'bs.base as boxStorageBase',
                'bs.coef as boxStorageCoef',
                'bs.liter as boxStorageLiter',
                'bd.fetched_at as fetchedAt'
            ])
            .whereNotNull('bd.id')
            .orderBy('bd.coef', 'asc')
            .orderBy('w.warehouse_name', 'asc');
    }
}
