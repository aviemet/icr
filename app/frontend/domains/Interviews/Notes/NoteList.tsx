import { useTranslation } from "react-i18next"

import { Badge } from "@/components"
import { DateTimeFormatter } from "@/components/Formatters"
import { CollectionPanel, RecordRow } from "@/features"

export interface NoteListProps {
	notes: Schema.EmployeeInterviewNotesPersisted[]
}

export function NoteList({ notes }: NoteListProps) {
	const { t } = useTranslation()

	return (
		<CollectionPanel
			title={ t("views.interviews.notes.title") }
			count={ notes.length }
			emptyLabel={ t("views.interviews.notes.empty") }
		>
			{ notes.map(note => (
				<RecordRow
					key={ note.id }
					title={ note.note || "-" }
					meta={ (
						<span>
							<Badge variant="light" size="sm">
								{ t(`views.interviews.notes.recommendations.${note.recommendation}`, { defaultValue: note.recommendation }) }
							</Badge>
							{ " " }
							<DateTimeFormatter>{ note.created_at }</DateTimeFormatter>
						</span>
					) }
				/>
			)) }
		</CollectionPanel>
	)
}
