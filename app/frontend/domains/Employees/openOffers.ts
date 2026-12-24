const OPEN_OFFER_STATUSES = new Set(["draft", "extended", "negotiating"])

export function isOpenOffer(offer: { status: string }) {
	return OPEN_OFFER_STATUSES.has(offer.status)
}

export function openOfferFor<TOffer extends { status: string }>(employee: { offers: TOffer[] }) {
	return employee.offers.find(isOpenOffer) ?? null
}
