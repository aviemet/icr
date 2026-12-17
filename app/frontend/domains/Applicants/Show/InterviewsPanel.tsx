import { useTranslation } from "react-i18next"

import { Link, Text } from "@/components"
import { DateTimeFormatter } from "@/components/Formatters"
import { CheckIcon } from "@/components/Icons"
import { MetricTile, RecordRow } from "@/features"
import { Routes } from "@/lib"

interface InterviewsPanelProps {
	employee: Schema.EmployeesApplicantShow
}

export function InterviewsPanel({ employee }: InterviewsPanelProps) {
	const { t } = useTranslation()
	const ordered = [...employee.interviews]
		.filter(interview => interview.scheduled_at)
		.sort((left, right) => String(left.scheduled_at).localeCompare(String(right.scheduled_at)))

	return (
		<MetricTile
			title={ t("views.applicants.show.overview.interviews") }
			icon={ <CheckIcon size={ 16 } /> }
		>
			{ ordered.length === 0
				? <Text size="sm" c="dimmed">{ t("views.applicants.show.overview.empty_interviews") }</Text>
				: ordered.map(interview => (
					<RecordRow
						key={ interview.id }
						title={ (
							<Link href={ Routes.interview(interview.id) }>
								{ interview.scheduled_at
									? <DateTimeFormatter>{ interview.scheduled_at }</DateTimeFormatter>
									: t("views.employees.show.hiring.unscheduled") }
							</Link>
						) }
						meta={ [interview.interview_type, interview.location].filter(Boolean).join(" - ") || undefined }
					/>
				)) }
		</MetricTile>
	)
}
