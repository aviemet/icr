import { useMemo } from "react"
import { useTranslation } from "react-i18next"

import { Box, Link, Stack, Table, DataTable, Text, type TableColumn } from "@/components"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { Routes, withLayout } from "@/lib"

interface ComplianceFormTemplatesIndexProps {
	form_templates: Schema.ComplianceFormTemplatesIndex[]
}

const ComplianceFormTemplatesIndex = ({ form_templates }: ComplianceFormTemplatesIndexProps) => {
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

	return (
		<Box>
			<SettingsPageHeader
				title={ t("views.settings.compliance_form_templates.title") }
				description={ t("views.settings.compliance_form_templates.description") }
			/>
			{ form_templates.length === 0
				? <Text>{ t("views.settings.compliance_form_templates.empty") }</Text>
				: (
					<Stack gap="md">
						<Table.Provider>
							<DataTable records={ form_templates } columns={ columns } />
						</Table.Provider>
					</Stack>
				) }
		</Box>
	)
}

export default withLayout(ComplianceFormTemplatesIndex, "settings")
