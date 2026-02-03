export const BLOOM_TRANSLATIONS: Record<string, string> = {
    "REMEMBER": "Lembrar",
    "UNDERSTAND": "Entender",
    "APPLY": "Aplicar",
    "ANALYZE": "Analisar",
    "EVALUATE": "Avaliar",
    "CREATE": "Criar"
};

export function translateBloomLevel(level: string | undefined): string {
    if (!level) return "";
    return BLOOM_TRANSLATIONS[level.toUpperCase()] || level;
}
