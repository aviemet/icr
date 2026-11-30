import { useTranslation } from "react-i18next"

import { Group, Link, Page, Section, Stack, Text, Title } from "@/components"
import { DefinitionsList, type ReportDefinitionListItem } from "@/domains/Reports"
import { Routes } from "@/lib"

interface ReportsDefinitionsIndexProps {
	report_definitions: ReportDefinitionListItem[]
}

export default function ReportsDefinitionsIndex({ report_definitions }: ReportsDefinitionsIndexProps) {
	const { t } = useTranslation()

	return (
		<Page title={ t("views.reports.definitions.title") }>
			<Stack gap="md">
				<Group justify="space-between" align="center">
					<Title order={ 2 }>{ t("views.reports.definitions.title") }</Title>
					<Link as="button" href={ Routes.reportRequests() } buttonProps={ { variant: "light" } }>
						{ t("views.reports.definitions.queue") }
					</Link>
				</Group>
				<Section variant="panel">
					<DefinitionsList reportDefinitions={ report_definitions } />
				</Section>
				<Text size="sm" c="dimmed">
					{ t("views.reports.queue.retention") }
				</Text>
			</Stack>
		</Page>
	)
}
