import { useTranslation } from "react-i18next"

import { Group, Link, Page, Section, Stack, Title } from "@/components"
import { RunReportForm, type ReportDefinitionShow } from "@/domains/Reports"
import { Routes } from "@/lib"

interface ReportsDefinitionShowProps {
	report_definition: ReportDefinitionShow
}

export default function ReportsDefinitionShow({ report_definition }: ReportsDefinitionShowProps) {
	const { t } = useTranslation()

	return (
		<Page
			title={ report_definition.name }
			breadcrumbs={ [
				{ title: t("views.reports.definitions.title"), href: Routes.reportDefinitions() },
				{ title: report_definition.name },
			] }
		>
			<Stack gap="md">
				<Group justify="space-between" align="center">
					<Title order={ 2 }>{ report_definition.name }</Title>
					<Link as="button" href={ Routes.reportRequests() } buttonProps={ { variant: "light" } }>
						{ t("views.reports.definitions.queue") }
					</Link>
				</Group>
				<Section variant="panel">
					<RunReportForm reportDefinition={ report_definition } />
				</Section>
			</Stack>
		</Page>
	)
}
