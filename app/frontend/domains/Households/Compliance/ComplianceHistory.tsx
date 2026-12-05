import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { Button, Link, Stack } from "@/components"
import { DateTimeFormatter } from "@/components/Formatters"
import { CollectionPanel, RecordRow } from "@/features"
import { Routes } from "@/lib"
import { usePermissions } from "@/lib/hooks"

interface ComplianceHistoryProps {
	household: Schema.HouseholdsShow
}

export function ComplianceHistory({ household }: ComplianceHistoryProps) {
	const { t } = useTranslation()
	const { can } = usePermissions()
	const canCreate = can("compliance/form_submissions", "create")
	const submissions = household.compliance_form_submissions ?? []

	return (
		<CollectionPanel
			title={ t("views.households.show.compliance.title") }
			emptyLabel={ t("views.households.show.compliance.empty") }
			actions={ canCreate
				? (
					<Button
						size="xs"
						variant="light"
						onClick={ () => router.post(Routes.householdComplianceFormSubmissions(household.slug)) }
					>
						{ t("views.households.show.compliance.start") }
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
										? <>{ t("views.households.show.compliance.due") }{ " " }<DateTimeFormatter>{ submission.due_on }</DateTimeFormatter></>
										: t("views.households.show.compliance.no_date")) }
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
									? t("views.households.show.compliance.continue")
									: t("views.households.show.compliance.view") }
							</Link>
						) }
					/>
				)) }
			</Stack>
		</CollectionPanel>
	)
}
