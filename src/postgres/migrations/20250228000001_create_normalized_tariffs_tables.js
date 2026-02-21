/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function up(knex) {
    await knex.schema.createTable('warehouses', (table) => {
        table.increments('id').primary();
        table.string('warehouse_name', 255).unique().notNullable();
        table.string('geo_name', 255).notNullable();
        table.timestamp('created_at').defaultTo(knex.fn.now());
        table.timestamp('updated_at').defaultTo(knex.fn.now());
    });

    await knex.schema.createTable('box_delivery', (table) => {
        table.increments('id').primary();
        table.integer('warehouse_id').unsigned().references('id').inTable('warehouses').onDelete('CASCADE').notNullable();
        table.date('date').notNullable();
        
        table.decimal('base', 10, 2);
        table.decimal('coef', 5, 2);
        table.decimal('liter', 10, 2);
        
        table.timestamp('fetched_at').defaultTo(knex.fn.now());
        
        table.unique(['warehouse_id', 'date'], { indexName: 'uk_delivery_warehouse_date' });
        table.index(['date'], 'idx_delivery_date');
    });

    await knex.schema.createTable('box_delivery_marketplace', (table) => {
        table.increments('id').primary();
        table.integer('warehouse_id').unsigned().references('id').inTable('warehouses').onDelete('CASCADE').notNullable();
        table.date('date').notNullable();
        
        table.decimal('base', 10, 2);
        table.decimal('coef', 5, 2);
        table.decimal('liter', 10, 2);
        
        table.timestamp('fetched_at').defaultTo(knex.fn.now());
        
        table.unique(['warehouse_id', 'date'], { indexName: 'uk_delivery_mp_warehouse_date' });
        table.index(['date'], 'idx_delivery_mp_date');
    });

    await knex.schema.createTable('box_storage', (table) => {
        table.increments('id').primary();
        table.integer('warehouse_id').unsigned().references('id').inTable('warehouses').onDelete('CASCADE').notNullable();
        table.date('date').notNullable();
        
        table.decimal('base', 10, 4);
        table.decimal('coef', 5, 2);
        table.decimal('liter', 10, 4);
        
        table.timestamp('fetched_at').defaultTo(knex.fn.now());
        
        table.unique(['warehouse_id', 'date'], { indexName: 'uk_storage_warehouse_date' });
        table.index(['date'], 'idx_storage_date');
    });
}

/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function down(knex) {
    await knex.schema.dropTableIfExists('box_storage');
    await knex.schema.dropTableIfExists('box_delivery_marketplace');
    await knex.schema.dropTableIfExists('box_delivery');
    await knex.schema.dropTableIfExists('warehouses');
}
