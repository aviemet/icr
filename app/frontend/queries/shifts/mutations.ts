import { useMutation, useQueryClient } from "@tanstack/react-query"
import axios from "axios"

import { assertStatus, HTTP_STATUS, Routes } from "@/lib"

import { type ReactMutationFunction } from ".."

export interface UpdateShiftNoteVariables {
	client_id: string | null
	body: string
	client_response: string
	concern_reported: boolean
	follow_up_notes: string
	status: "draft" | "submitted"
	attestation: boolean
}

export interface UpdateShiftNoteResponse {
	shift_note: Schema.ShiftNote
}

export const useUpdateShiftNote: ReactMutationFunction<
	UpdateShiftNoteResponse,
	UpdateShiftNoteVariables,
	{ shiftId: string }
> = (options) => {
	const queryClient = useQueryClient()
	const { shiftId } = options.params

	return useMutation({
		mutationFn: async (variables) => {
			const res = await axios.patch<UpdateShiftNoteResponse>(
				Routes.shiftNote(shiftId),
				{ shift_note: variables },
				{ headers: { Accept: "application/json" } },
			)
			assertStatus(res, HTTP_STATUS.OK)
			return res.data
		},
		mutationKey: ["shifts", shiftId, "note", "update"],
		onSuccess: (data, variables, context) => {
			queryClient.invalidateQueries({ queryKey: ["shifts", shiftId, "note"] })
			queryClient.invalidateQueries({
				predicate: (query) => query.queryKey.some((key) => typeof key === "string" && key.includes("/schedule")),
			})
			options.onSuccess?.(data, variables)
		},
	})
}
