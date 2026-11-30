import { useTranslation } from "react-i18next"

import { Group, Link, Page, Section, Stack, Title } from "@/components"
import { WorkQueue, type ComplianceQueueCounts, type ComplianceQueueTab } from "@/domains/Compliance"
import { Routes } from "@/lib"

interface ComplianceFormSubmissionsIndexProps {
	form_submissions: Schema.ComplianceFormSubmissionsIndex[]
	tab: ComplianceQueueTab
	counts: ComplianceQueueCounts
	pagination: Schema.Pagination
}

export default function ComplianceFormSubmissionsIndex({
	form_submissions,
	tab,
	counts,
}: ComplianceFormSubmissionsIndexProps) {
	const { t } = useTranslation()

	return (
		<Page title={ t("views.compliance.title") }>
			<Stack gap="md">
				<Group justify="space-between" align="center">
					<Title order={ 2 }>{ t("views.compliance.queue.title") }</Title>
					<Link as="button" href={ Routes.settingsComplianceFormTemplates() } buttonProps={ { variant: "light" } }>
						{ t("views.compliance.queue.form_templates") }
					</Link>
				</Group>
				<Section variant="panel">
					<WorkQueue formSubmissions={ form_submissions } tab={ tab } counts={ counts } />
				</Section>
			</Stack>
		</Page>
	)
}
