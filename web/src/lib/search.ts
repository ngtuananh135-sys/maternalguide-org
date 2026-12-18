export const normalizeSearch = (text: string) => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
