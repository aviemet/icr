import { router } from "@inertiajs/react"
import { useModals } from "@mantine/modals"
import { useTranslation } from "react-i18next"

import { Button, Group, Text } from "@/components"
import { useTableContext } from "@/components/Table/Provider"
import { confirmBusyAction } from "@/features"
import { Routes } from "@/lib"

interface PayrollTableFooterProps {
	payPeriodId: string
	employeeCount: number
	totalRegularHours?: number
	totalOtHours?: number
	canApprove: boolean
	timesheetIdsByEmployee: Record<string, string>
}

export function PayrollTableFooter({
	payPeriodId,
	employeeCount,
	totalRegularHours = 0,
	totalOtHours = 0,
	canApprove,
	timesheetIdsByEmployee,
}: PayrollTableFooterProps) {
	const { t } = useTranslation()
	const modals = useModals()

	const tableContext = useTableContext(false)
	const selectedRecordIds = tableContext?.selectedRecordIds ?? []
	const selectedCount = selectedRecordIds.length
	const selectedTimesheetIds = selectedRecordIds
		.map(employeeId => timesheetIdsByEmployee[employeeId])
		.filter((timesheetId): timesheetId is string => Boolean(timesheetId))
	const canApproveSelected = selectedCount > 0 && selectedTimesheetIds.length > 0

	if(employeeCount === 0 && selectedCount === 0) return null

	const postBulkApprove = (payload: {
		timesheet_ids?: string[]
		approve_all?: boolean
		pay_period_id: string
	}) => new Promise<void>((resolve, reject) => {
		router.post(Routes.bulkApproveTimesheets(), payload, {
			onSuccess: () => resolve(),
			onError: () => reject(new Error("bulk approve failed")),
		})
	})

	return (
		<Group justify="space-between" wrap="wrap" gap="md">
			<Group gap="md">
				{ selectedCount > 0 && (
					<Text size="sm" c="dimmed">
						{ t("views.timesheets.index.footer_selected", { count: selectedCount }) }
					</Text>
				) }
				<Text size="sm" c="dimmed">
					{ t("views.timesheets.index.footer_total_hours", { count: totalRegularHours }) }
				</Text>
				<Text size="sm" c="dimmed">
					{ t("views.timesheets.index.footer_ot_hours", { count: totalOtHours }) }
				</Text>
			</Group>
			{ canApprove && (
				<Group>
					<Button
						variant="filled"
						disabled={ !canApproveSelected }
						onClick={ () => {
							confirmBusyAction({
								modals,
								title: t("views.pay_periods.show.bulk_approve_title"),
								children: (
									<Text size="sm">{ t("views.pay_periods.show.bulk_approve_body") }</Text>
								),
								confirmLabel: t("views.pay_periods.show.bulk_approve_confirm"),
								cancelLabel: t("views.pay_periods.show.bulk_approve_cancel"),
								confirmColor: "blue",
								run: () => postBulkApprove({
									timesheet_ids: selectedTimesheetIds,
									pay_period_id: payPeriodId,
								}),
							})
						} }
					>
						{ t("views.timesheets.index.approve_selected") }
					</Button>
					<Button
						variant="default"
						onClick={ () => {
							confirmBusyAction({
								modals,
								title: t("views.pay_periods.show.bulk_approve_all_title"),
								children: (
									<Text size="sm">{ t("views.pay_periods.show.bulk_approve_all_body") }</Text>
								),
								confirmLabel: t("views.pay_periods.show.bulk_approve_confirm"),
								cancelLabel: t("views.pay_periods.show.bulk_approve_cancel"),
								confirmColor: "blue",
								run: () => postBulkApprove({
									approve_all: true,
									pay_period_id: payPeriodId,
								}),
							})
						} }
					>
						{ t("views.timesheets.index.approve_all_clean") }
					</Button>
				</Group>
			) }
		</Group>
	)
}
