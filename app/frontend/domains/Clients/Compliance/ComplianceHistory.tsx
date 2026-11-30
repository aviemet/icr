import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { Button, Link, Stack } from "@/components"
import { DateTimeFormatter } from "@/components/Formatters"
import { CollectionPanel, RecordRow } from "@/features"
import { Routes } from "@/lib"
import { usePermissions } from "@/lib/hooks"

interface ComplianceHistoryProps {
	client: Schema.ClientsShow
}

export function ComplianceHistory({ client }: ComplianceHistoryProps) {
	const { t } = useTranslation()
	const { can } = usePermissions()
	const canCreate = can("compliance/form_submissions", "create")
	const submissions = client.compliance_form_submissions ?? []

	return (
		<CollectionPanel
			title={ t("views.clients.show.compliance.title") }
			count={ submissions.length }
			emptyLabel={ t("views.clients.show.compliance.empty") }
			actions={ canCreate
				? (
					<Button
						size="xs"
						variant="light"
						onClick={ () => router.post(Routes.clientComplianceFormSubmissions(client.slug)) }
					>
						{ t("views.clients.show.compliance.start") }
					</Button>
				)
				: undefined }
		>
			<Stack gap="xs">
				{ submissions.map(submission => (
					<RecordRow
						key={ submission.id }
						title={ submission.form_template.name }
						meta={ (
							<span>
								{ submission.status }
								{ " · " }
								{ submission.inspected_on
									? <DateTimeFormatter>{ submission.inspected_on }</DateTimeFormatter>
									: (submission.due_on
										? <>{ t("views.clients.show.compliance.due") }{ " " }<DateTimeFormatter>{ submission.due_on }</DateTimeFormatter></>
										: t("views.clients.show.compliance.no_date")) }
							</span>
						) }
						actions={ (
							<Link
								as="button"
								href={ submission.status === "draft"
									? Routes.editComplianceFormSubmission(submission.id)
									: Routes.complianceFormSubmission(submission.id) }
								buttonProps={ { size: "xs", variant: "subtle" } }
							>
								{ submission.status === "draft"
									? t("views.clients.show.compliance.continue")
									: t("views.clients.show.compliance.view") }
							</Link>
						) }
					/>
				)) }
			</Stack>
		</CollectionPanel>
	)
}
