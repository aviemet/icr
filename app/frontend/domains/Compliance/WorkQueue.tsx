import { router } from "@inertiajs/react"
import { useMemo } from "react"
import { useTranslation } from "react-i18next"

import { Button, Group, Link, Stack, Table, DataTable, Text, type TableColumn } from "@/components"
import { DateTimeFormatter } from "@/components/Formatters"
import { Routes } from "@/lib"

export type ComplianceQueueTab = "due" | "overdue" | "open_actions" | "submitted" | "all"

export interface ComplianceQueueCounts {
	due: number
	overdue: number
	open_actions: number
	submitted: number
	all: number
}

interface WorkQueueProps {
	formSubmissions: Schema.ComplianceFormSubmissionsIndex[]
	tab: ComplianceQueueTab
	counts: ComplianceQueueCounts
}

const TAB_IDS: ComplianceQueueTab[] = ["due", "overdue", "open_actions", "submitted", "all"]

export function WorkQueue({ formSubmissions, tab, counts }: WorkQueueProps) {
	const { t } = useTranslation()

	const setTab = (nextTab: ComplianceQueueTab) => {
		router.get(Routes.complianceFormSubmissions({ tab: nextTab }), {}, {
			preserveState: true,
			preserveScroll: true,
		})
	}

	const columns = useMemo<TableColumn<Schema.ComplianceFormSubmissionsIndex>[]>(() => [
		{
			accessor: "subject_label",
			title: t("views.compliance.queue.columns.subject"),
			render: (submission) => (
				<Link href={ Routes.complianceFormSubmission(submission.id) }>
					{ submission.subject_label }
				</Link>
			),
		},
		{
			accessor: "form_template",
			title: t("views.compliance.queue.columns.form"),
			render: (submission) => submission.form_template.name,
		},
		{
			accessor: "due_on",
			title: t("views.compliance.queue.columns.due"),
			render: (submission) => (
				submission.due_on
					? <DateTimeFormatter>{ submission.due_on }</DateTimeFormatter>
					: "-"
			),
		},
		{
			accessor: "status",
			title: t("views.compliance.queue.columns.status"),
		},
		{
			accessor: "overdue",
			title: t("views.compliance.queue.columns.overdue"),
			render: (submission) => (submission.overdue ? t("views.compliance.answers.yes") : "-"),
		},
		{
			accessor: "open_corrective_actions_count",
			title: t("views.compliance.queue.columns.open_actions"),
		},
		{
			accessor: "id",
			title: "",
			render: (submission) => (
				submission.status === "draft"
					? (
						<Link as="button" href={ Routes.editComplianceFormSubmission(submission.id) } buttonProps={ { size: "xs", variant: "light" } }>
							{ t("views.compliance.queue.continue") }
						</Link>
					)
					: (
						<Link as="button" href={ Routes.complianceFormSubmission(submission.id) } buttonProps={ { size: "xs", variant: "subtle" } }>
							{ t("views.compliance.queue.view") }
						</Link>
					)
			),
		},
	], [t])

	return (
		<Stack gap="md">
			<Group gap="xs">
				{ TAB_IDS.map(tabId => (
					<Button
						key={ tabId }
						variant={ tab === tabId ? "filled" : "light" }
						size="xs"
						onClick={ () => setTab(tabId) }
					>
						{ `${t(`views.compliance.queue.tabs.${tabId}`)} (${counts[tabId]})` }
					</Button>
				)) }
			</Group>
			{ formSubmissions.length === 0
				? <Text>{ t("views.compliance.queue.empty") }</Text>
				: (
					<Table.Provider>
						<DataTable
							records={ formSubmissions }
							columns={ columns }
						/>
					</Table.Provider>
				) }
		</Stack>
	)
}
