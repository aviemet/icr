import { useTranslation } from "react-i18next"

import { Link } from "@/components"
import { RequestsTable } from "@/domains/TimeOff/RequestsTable"
import { CollectionPanel } from "@/features"
import { Routes } from "@/lib"

interface EmployeeTimeOffProps {
	employee: Pick<Schema.EmployeesShow, "id">
	requests: Schema.TimeOffRequestsIndex[]
	canApprove?: boolean
	canCreate?: boolean
	canRecord?: boolean
	currentEmployeeId?: string
}

export function EmployeeTimeOff({
	employee,
	requests,
	canApprove = false,
	canCreate = false,
	canRecord = false,
	currentEmployeeId,
}: EmployeeTimeOffProps) {
	const { t } = useTranslation()

	return (
		<CollectionPanel
			title={ t("views.employees.show.time_off.title") }
			count={ requests.length }
			emptyLabel={ t("views.employees.show.time_off.empty") }
			actions={ (
				<>
					{ canCreate && (
						<Link
							as="button"
							href={ Routes.newTimeOffRequest() }
							buttonProps={ { variant: "filled", size: "sm" } }
						>
							{ t("views.time_off.index.request_cta") }
						</Link>
					) }
					{ canRecord && (
						<Link
							as="button"
							href={ Routes.newTimeOffRequest({ record_leave: true, employee_id: employee.id }) }
							buttonProps={ { variant: "filled", size: "sm" } }
						>
							{ t("views.time_off.index.record_cta") }
						</Link>
					) }
				</>
			) }
		>
			{ requests.length > 0
				? (
					<RequestsTable
						requests={ requests }
						emptyLabel={ t("views.employees.show.time_off.empty") }
						canApprove={ canApprove }
						canCancelOwn
						currentEmployeeId={ currentEmployeeId }
					/>
				)
				: null }
		</CollectionPanel>
	)
}
