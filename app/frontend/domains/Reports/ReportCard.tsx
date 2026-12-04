import { useTranslation } from "react-i18next"

import { Badge, Group, Link } from "@/components"
import * as board from "@/features/RecordShow/BoardPrimitives.css"
import { Routes } from "@/lib"

import * as classes from "./ReportCard.css"
import { REPORT_CATEGORY_ICONS } from "./reportCategories"

interface ReportCardProps {
	report: Schema.ReportDefinitionsIndex
}

export function ReportCard({ report }: ReportCardProps) {
	const { t } = useTranslation()
	const CategoryIcon = REPORT_CATEGORY_ICONS[report.category]

	return (
		<Link href={ Routes.reportDefinition(report.slug) } className={ board.actionTile }>
			<span className={ board.actionTitle }>
				<span className={ board.actionIcon }><CategoryIcon /></span>
				{ report.name }
			</span>
			<span className={ board.actionHint }>{ report.description }</span>
			<Group gap="xs" className={ classes.badges }>
				<Badge size="xs" variant="default">{ report.format.toUpperCase() }</Badge>
				{ report.phi && <Badge size="xs" color="orange" variant="light">{ t("views.reports.card.phi") }</Badge> }
			</Group>
		</Link>
	)
}
