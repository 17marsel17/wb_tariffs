export interface TariffRecord {
    warehouseName: string;
    geoName: string;
    date: string;
    
    boxDeliveryBase: number | null;
    boxDeliveryCoef: number | null;
    boxDeliveryLiter: number | null;
    
    boxDeliveryMarketplaceBase: number | null;
    boxDeliveryMarketplaceCoef: number | null;
    boxDeliveryMarketplaceLiter: number | null;
    
    boxStorageBase: number | null;
    boxStorageCoef: number | null;
    boxStorageLiter: number | null;
    
    fetchedAt?: Date;
}

export interface WarehouseRecord {
    id?: number;
    warehouseName: string;
    geoName: string;
}

export interface BoxDeliveryRecord {
    id?: number;
    warehouseId: number;
    date: string;
    base: number | null;
    coef: number | null;
    liter: number | null;
    fetchedAt?: Date;
}

export interface BoxDeliveryMarketplaceRecord {
    id?: number;
    warehouseId: number;
    date: string;
    base: number | null;
    coef: number | null;
    liter: number | null;
    fetchedAt?: Date;
}

export interface BoxStorageRecord {
    id?: number;
    warehouseId: number;
    date: string;
    base: number | null;
    coef: number | null;
    liter: number | null;
    fetchedAt?: Date;
}
