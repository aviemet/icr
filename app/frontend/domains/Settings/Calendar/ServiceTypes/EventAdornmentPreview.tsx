import { useMemo } from "react"
import { useTranslation } from "react-i18next"

import { Stack, Text } from "@/components"
import { useFormField } from "@/components/Form"
import { CalendarEventPreview } from "@/features/CalendarSchedule"

const PREVIEW_COLOR = "#2F6FED"

function asColor(value: unknown): string | undefined {
	return typeof value === "string" && value !== "" ? value : undefined
}

interface EventAdornmentPreviewProps {
	title: string
	color?: string
	fieldNames: {
		borderLeft: string
		barLeft: string
		barRight: string
	}
}

export function EventAdornmentPreview({ title, color, fieldNames }: EventAdornmentPreviewProps) {
	const { t } = useTranslation()
	const [borderLeftColor] = useFormField(fieldNames.borderLeft)
	const [barLeftColor] = useFormField(fieldNames.barLeft)
	const [barRightColor] = useFormField(fieldNames.barRight)

	const start = useMemo(() => new Date(), [])
	const end = useMemo(() => new Date(start.getTime() + 60 * 60 * 1000), [start])

	const event = {
		id: "adornment-preview",
		title,
		start,
		end,
		color: color ?? PREVIEW_COLOR,
		borderLeftColor: asColor(borderLeftColor),
		barLeftColor: asColor(barLeftColor),
		barRightColor: asColor(barRightColor),
	}

	return (
		<Stack gap="xs">
			<Text size="sm" fw={ 500 }>{ t("views.settings.calendar.service_types_preview_label") }</Text>
			<CalendarEventPreview event={ event } />
		</Stack>
	)
}
