import { useMemo } from "react"
import { useTranslation } from "react-i18next"

import { Box } from "@/components"
import { Calendar } from "@/components/Calendar"
import { VIEWS } from "@/components/Calendar/views"

import {
	entriesToEvents,
	serializerEntriesToDrafts,
} from "./entryEventMapping"
import { PATTERN_ANCHOR_MONDAY } from "./patternAnchor"
import { createPatternLocalizer } from "./patternLocalizer"

const DEFAULT_SERVICE_TYPE_SLUG = "regular"
const PREVIEW_VIEWS = [VIEWS.weekStrip] as const

type TemplatePatternPreviewProps = {
	entries: Schema.ShiftTemplateEntry[] | undefined
}

export function TemplatePatternPreview({ entries }: TemplatePatternPreviewProps) {
	const { t } = useTranslation()
	const localizer = useMemo(() => createPatternLocalizer(), [])
	const events = useMemo(
		() => entriesToEvents(serializerEntriesToDrafts(entries, DEFAULT_SERVICE_TYPE_SLUG)),
		[entries],
	)

	return (
		<Box style={ { pointerEvents: "none" } }>
			<Calendar
				defaultDate={ PATTERN_ANCHOR_MONDAY }
				defaultView={ VIEWS.weekStrip }
				views={ PREVIEW_VIEWS }
				events={ events }
				localizer={ localizer }
				toolbar={ false }
				onClick={ () => false }
				showDailyTotals={ false }
				maxEvents={ 8 }
				defaultTitleBuilder={ ({ open, title }) => (open ? t("views.clients.schedule.popover.open_shift") : title) }
			/>
		</Box>
	)
}
