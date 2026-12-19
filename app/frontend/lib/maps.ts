type MapsAddress = Pick<Schema.Address, "address" | "address_2" | "city" | "region" | "postal">

export function mapsSearchUrl(address: MapsAddress) {
	const query = [
		address.address,
		address.address_2,
		address.city,
		address.region,
		address.postal,
	].filter(Boolean).join(", ")

	return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}
