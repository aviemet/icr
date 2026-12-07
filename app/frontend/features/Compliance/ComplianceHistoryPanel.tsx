import { router } from "@inertiajs/react"

import { Button, Link, Stack } from "@/components"
import { DateTimeFormatter } from "@/components/Formatters"
import { Routes } from "@/lib"
import { usePermissions } from "@/lib/hooks"

import { CollectionPanel } from "../RecordShow/CollectionPanel"
import { RecordRow } from "../RecordShow/RecordRow"

interface ComplianceHistoryPanelProps {
	submissions: Schema.ComplianceFormSubmissionsPersisted[]
	startUrl: string
	labels: {
		title: string
		empty: string
		start: string
		due: string
		noDate: string
		continue: string
		view: string
	}
}

export function ComplianceHistoryPanel({ submissions, startUrl, labels }: ComplianceHistoryPanelProps) {
	const { can } = usePermissions()
	const canCreate = can("compliance/form_submissions", "create")

	return (
		<CollectionPanel
			title={ labels.title }
			emptyLabel={ labels.empty }
			actions={ canCreate
				? (
					<Button size="xs" variant="light" onClick={ () => router.post(startUrl) }>
						{ labels.start }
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
								{ " \u00b7 " }
								{ submission.inspected_on
									? <DateTimeFormatter>{ submission.inspected_on }</DateTimeFormatter>
									: (submission.due_on
										? <>{ labels.due }{ " " }<DateTimeFormatter>{ submission.due_on }</DateTimeFormatter></>
										: labels.noDate) }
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
								{ submission.status === "draft" ? labels.continue : labels.view }
							</Link>
						) }
					/>
				)) }
			</Stack>
		</CollectionPanel>
	)
}
