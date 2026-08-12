export const formatCLP = (value: string | number): string => {
  if (!value) return '';
  // Remove non-numeric characters
  const cleanValue = value.toString().replace(/\D/g, '');
  if (!cleanValue) return '';
  // Format with dots
  return parseInt(cleanValue, 10).toLocaleString('es-CL');
};

export const parseCLP = (value: string): number => {
  if (!value) return 0;
  return parseInt(value.replace(/\D/g, ''), 10) || 0;
};
