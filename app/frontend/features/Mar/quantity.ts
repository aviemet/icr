export const formatQuantity = (value: string | number | null | undefined, signed = false) => {
	const number = Number(value ?? 0)
	const text = Number.isInteger(number) ? String(number) : number.toFixed(2).replace(/\.?0+$/, "")
	return signed && number > 0 ? `+${text}` : text
}
