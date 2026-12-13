import { useQueryClient } from "@tanstack/react-query"
import { useEffect, useState } from "react"

import { usePageProps } from "@/lib/hooks"

import { fetchShiftCombineOffers, type ShiftCombineOffer } from "./combineOffers"
import { CombineShiftModal } from "./CombineShiftModal"

type CombineOfferShare = {
	client_slug?: string
	household_slug?: string
}

function isCombineOfferShare(value: unknown): value is CombineOfferShare {
	return typeof value === "object" && value !== null
}

type CombineOfferPromptProps = {
	clientSlug?: string
	householdSlug?: string
	shiftId?: string | null
	onShiftOfferConsumed?: () => void
}

export function CombineOfferPrompt({
	clientSlug,
	householdSlug,
	shiftId,
	onShiftOfferConsumed,
}: CombineOfferPromptProps) {
	const { combine_offer: combineOffer } = usePageProps()
	const queryClient = useQueryClient()
	const [offers, setOffers] = useState<ShiftCombineOffer[]>([])
	const [opened, setOpened] = useState(false)

	useEffect(() => {
		const share = isCombineOfferShare(combineOffer) ? combineOffer : undefined
		const nextClientSlug = share?.client_slug ?? (shiftId ? clientSlug : undefined)
		const nextHouseholdSlug = share?.household_slug ?? (shiftId ? householdSlug : undefined)
		if(!shiftId && !share) return

		void fetchShiftCombineOffers({
			shiftId: shiftId ?? undefined,
			clientSlug: nextHouseholdSlug ? undefined : nextClientSlug,
			householdSlug: nextHouseholdSlug,
		}).then((nextOffers) => {
			if(nextOffers.length === 0) {
				onShiftOfferConsumed?.()
				return
			}
			setOffers(nextOffers)
			setOpened(true)
		}).catch(() => {
			onShiftOfferConsumed?.()
		})
	}, [clientSlug, combineOffer, householdSlug, onShiftOfferConsumed, shiftId])

	const close = () => {
		setOpened(false)
		setOffers([])
		onShiftOfferConsumed?.()
	}

	const refresh = () => {
		if(householdSlug) {
			void queryClient.invalidateQueries({ queryKey: [`households/${householdSlug}/schedule`] })
		}
		if(clientSlug) {
			void queryClient.invalidateQueries({ queryKey: [`clients/${clientSlug}/schedule`] })
		}
		close()
	}

	return (
		<CombineShiftModal
			offers={ offers }
			opened={ opened }
			onClose={ close }
			onCombined={ refresh }
		/>
	)
}
