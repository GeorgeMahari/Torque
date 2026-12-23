export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
export const isPhone = (value: string) => /^[+\d\s().-]+$/.test(value.trim()) && value.replace(/\D/g, '').length >= 7
export const isName = (value: string) => value.trim().length >= 2
