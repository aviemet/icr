import { useQuery } from "@tanstack/react-query"
import axios from "axios"

import { assertStatus, HTTP_STATUS, Routes } from "@/lib"

import { type ReactQueryFunction } from ".."

export interface ShiftNotePayload {
	shift_note: Schema.ShiftNote
	can_edit: boolean
}

export const useShiftNote: ReactQueryFunction<ShiftNotePayload, { shiftId: string }> = (params, options) => {
	return useQuery({
		queryKey: ["shifts", params.shiftId, "note"],
		queryFn: async () => {
			const res = await axios.get<ShiftNotePayload>(Routes.shiftNote(params.shiftId), {
				headers: { Accept: "application/json" },
			})
			assertStatus(res, HTTP_STATUS.OK)
			if(!res.data?.shift_note) throw new Error("Shift note unavailable")
			return res.data
		},
		...options,
	})
}
