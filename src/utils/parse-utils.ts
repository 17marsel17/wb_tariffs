export function parseRuDecimal(value: string | null | undefined): number | null {
    if (!value) return null;
    const normalized = value.replace(',', '.');
    const parsed = parseFloat(normalized);
    return isNaN(parsed) ? null : parsed;
}
