import { useMemo } from "react"
import { useTranslation } from "react-i18next"

import { DataTable, Link, Stack, Table, Text, type TableColumn } from "@/components"
import { SettingsTablePaper } from "@/domains/Settings/SettingsTablePaper"
import { Routes } from "@/lib"

interface ComplianceFormTemplatesTableProps {
	formTemplates: Schema.ComplianceFormTemplatesIndex[]
}

export function ComplianceFormTemplatesTable({ formTemplates }: ComplianceFormTemplatesTableProps) {
	const { t } = useTranslation()

	const columns = useMemo<TableColumn<Schema.ComplianceFormTemplatesIndex>[]>(() => [
		{
			accessor: "name",
			title: t("views.common.status.name"),
			render: (template) => (
				<Link href={ Routes.settingsComplianceFormTemplate(template.slug) }>
					{ template.name }
				</Link>
			),
		},
		{ accessor: "cadence", title: t("views.settings.compliance_form_templates.cadence") },
		{ accessor: "subject_type", title: t("views.settings.compliance_form_templates.subject") },
		{
			accessor: "active",
			title: t("views.common.status.active"),
			render: (template) => (
				template.active
					? t("views.settings.compliance_form_templates.yes")
					: t("views.settings.compliance_form_templates.no")
			),
		},
	], [t])

	if(formTemplates.length === 0) {
		return <Text>{ t("views.settings.compliance_form_templates.empty") }</Text>
	}

	return (
		<Stack gap="md">
			<SettingsTablePaper>
				<Table.Provider>
					<DataTable records={ formTemplates } columns={ columns } />
				</Table.Provider>
			</SettingsTablePaper>
		</Stack>
	)
}
