import { router } from "@inertiajs/react"
import { type useModals } from "@mantine/modals"
import { type ReactNode } from "react"

import { confirmBusyAction } from "@/features/ConfirmBusyAction/confirmBusyAction"
import { Routes } from "@/lib"

import { type UnreviewedShiftRow } from "./periodTypes"

interface FinalApproveWithWarningOptions {
	modals: ReturnType<typeof useModals>
	timesheetId: string
	unreviewedShifts: UnreviewedShiftRow[]
	title: string
	confirmLabel: string
	cancelLabel: string
	buildBody: (shifts: UnreviewedShiftRow[]) => ReactNode
}

export function finalApproveWithWarning({
	modals,
	timesheetId,
	unreviewedShifts,
	title,
	confirmLabel,
	cancelLabel,
	buildBody,
}: FinalApproveWithWarningOptions) {
	const postApprove = () => router.post(Routes.approveTimesheet(timesheetId))

	if(unreviewedShifts.length === 0) {
		postApprove()
		return
	}

	confirmBusyAction({
		modals,
		title,
		children: buildBody(unreviewedShifts),
		confirmLabel,
		cancelLabel,
		confirmColor: "blue",
		run: async () => {
			postApprove()
		},
	})
}
