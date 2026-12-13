import axios from "axios"

import { Routes, assertStatus, HTTP_STATUS } from "@/lib"

export type ShiftCombineOffer = {
	earlier_shift_id: string
	later_shift_id: string
	employee_id: string
	employee_name?: string
	starts_at: string
	ends_at: string
	service_type_id: string
	client_ids: string[]
}

export async function fetchShiftCombineOffers(params: {
	shiftId?: string
	clientSlug?: string
	householdSlug?: string
}): Promise<ShiftCombineOffer[]> {
	const response = await axios.get(Routes.apiShiftCombineOffers({
		shift_id: params.shiftId,
		client_slug: params.clientSlug,
		household_slug: params.householdSlug,
	}))
	assertStatus(response, HTTP_STATUS.OK)
	return response.data as ShiftCombineOffer[]
}

export async function combineShifts(earlierShiftId: string, laterShiftId: string): Promise<void> {
	const response = await axios.post(Routes.apiShiftCombines(), {
		earlier_shift_id: earlierShiftId,
		later_shift_id: laterShiftId,
	})
	assertStatus(response, HTTP_STATUS.OK)
}
