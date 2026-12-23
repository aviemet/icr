import { useQuery } from "@tanstack/react-query"
import axios from "axios"

import { assertStatus, HTTP_STATUS, Routes } from "@/lib"

import { type ReactQueryFunction } from ".."

export interface ShiftNoteEntry {
	client_id: string | null
	client_name: string | null
	shift_note: Schema.ShiftNote
	legacy_note: Schema.ShiftNote | null
	can_edit: boolean
	attestation_required: boolean
}

export interface ShiftNotesPayload {
	notes: ShiftNoteEntry[]
}

export const useShiftNotes: ReactQueryFunction<ShiftNotesPayload, { shiftId: string }> = (params, options) => {
	return useQuery({
		queryKey: ["shifts", params.shiftId, "note"],
		queryFn: async () => {
			const res = await axios.get<ShiftNotesPayload>(Routes.shiftNote(params.shiftId), {
				headers: { Accept: "application/json" },
			})
			assertStatus(res, HTTP_STATUS.OK)
			if(!res.data?.notes) throw new Error("Service notes unavailable")
			return res.data
		},
		...options,
	})
}
