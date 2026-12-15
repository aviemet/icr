import { useTranslation } from "react-i18next"

import {
	Badge,
	Button,
	Modal,
	Stack,
	Text,
	Table,
	DataTable,
	type TableColumn,
} from "@/components"

import { type ServiceTypeOption, describeCriteriaGroup } from "./criterionUtils"
import { ExemptionFormModalBody } from "./ExemptionFormModalBody"

interface ExemptionsTableProps {
	exemptions: Schema.OvertimeExemption[]
	serviceTypeOptions: ServiceTypeOption[]
}

export function ExemptionsTable({ exemptions, serviceTypeOptions }: ExemptionsTableProps) {
	const { t } = useTranslation()

	const criteriaSummaries = (exemption: Schema.OvertimeExemption): string[] => exemption.criteria
		.map(group => describeCriteriaGroup(group, serviceTypeOptions, t))
		.filter(summary => summary !== "")

	const columns: TableColumn<Schema.OvertimeExemption>[] = [
		{
			accessor: "name",
			title: t("views.settings.payroll.overtime_exemptions.columns.name"),
			render: exemption => (
				<Text fw={ 500 }>{ exemption.name }</Text>
			),
		},
		{
			accessor: "active",
			title: t("views.settings.payroll.overtime_exemptions.columns.status"),
			render: exemption => (
				<Badge
					variant="light"
					color={ exemption.active ? "green" : "gray" }
					size="sm"
				>
					{ exemption.active
						? t("views.settings.payroll.overtime_exemptions.active")
						: t("views.settings.payroll.overtime_exemptions.inactive") }
				</Badge>
			),
		},
		{
			accessor: "criteria",
			title: t("views.settings.payroll.overtime_exemptions.columns.criteria"),
			render: exemption => (
				<Stack gap={ 2 }>
					{ criteriaSummaries(exemption).map((summary, groupIndex) => (
						<Text key={ groupIndex } size="sm" c="dimmed">
							{ groupIndex > 0
								? `${t("views.settings.payroll.overtime_exemptions.criteria_or")} ${summary}`
								: summary }
						</Text>
					)) }
				</Stack>
			),
		},
		{
			accessor: "actions",
			title: t("views.settings.payroll.overtime_exemptions.columns.actions"),
			titleClassName: "actionsCell",
			cellsClassName: "actionsCell",
			render: exemption => (
				<Modal
					title={ t("views.settings.payroll.overtime_exemptions.form_title_edit") }
					size="xl"
					trigger={ (
						<Button variant="subtle" size="compact-sm">
							{ t("views.settings.payroll.overtime_exemptions.edit") }
						</Button>
					) }
				>
					<ExemptionFormModalBody
						exemption={ exemption }
						serviceTypeOptions={ serviceTypeOptions }
					/>
				</Modal>
			),
		},
	]

	return (
		<Table.Provider>
			<DataTable
				columns={ columns }
				records={ exemptions }
				selectable={ false }
				height="auto"
				emptyState={ (
					<Text size="sm" c="dimmed">
						{ t("views.settings.payroll.overtime_exemptions.empty") }
					</Text>
				) }
			/>
		</Table.Provider>
	)
}
