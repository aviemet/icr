import { useTranslation } from "react-i18next"

import { Link, Text } from "@/components"
import { CalendarIcon } from "@/components/Icons"
import { employeeShowPath } from "@/domains/Employees/employeeRecordPaths"
import { MetricLine, MetricTile, RecordRow } from "@/features"

interface DocumentsPanelProps {
	employee: Schema.EmployeesApplicantShow
}

const DOCUMENT_PREVIEW_LIMIT = 5

export function DocumentsPanel({ employee }: DocumentsPanelProps) {
	const { t } = useTranslation()
	const showPath = employeeShowPath(employee)
	const documents = employee.documents.slice(0, DOCUMENT_PREVIEW_LIMIT)
	const hasMore = employee.documents.length > DOCUMENT_PREVIEW_LIMIT
	const hasAny = Boolean(employee.resume || employee.cover_letter || documents.length > 0)

	return (
		<MetricTile
			title={ t("views.applicants.show.overview.documents") }
			icon={ <CalendarIcon size={ 16 } /> }
		>
			{ employee.resume && (
				<MetricLine
					label={ t("views.employees.show.hiring.resume") }
					value={ (
						<Link href={ employee.resume.url } target="_blank">
							{ employee.resume.filename }
						</Link>
					) }
				/>
			) }
			{ employee.cover_letter && (
				<MetricLine
					label={ t("views.employees.show.hiring.cover_letter") }
					value={ (
						<Link href={ employee.cover_letter.url } target="_blank">
							{ employee.cover_letter.filename }
						</Link>
					) }
				/>
			) }
			{ documents.map(document => (
				<RecordRow
					key={ document.id }
					title={ (
						<Link href={ document.download_url } target="_blank">
							{ document.title }
						</Link>
					) }
					meta={ document.category?.name }
				/>
			)) }
			{ hasMore && (
				<Link href={ `${showPath}?tab=documents` }>
					{ t("views.applicants.show.overview.view_all_documents") }
				</Link>
			) }
			{ !hasAny && (
				<Text size="sm" c="dimmed">{ t("views.applicants.show.overview.empty_documents") }</Text>
			) }
		</MetricTile>
	)
}
