import { Presence } from "@/components"
import { DateTimeFormatter } from "@/components/Formatters"

interface OptionalDateCellProps {
	value?: Date | string | null
	format?: "dateEnglish" | "dateShort"
	tooltipFromNow?: boolean
}

export function OptionalDateCell({
	value,
	format = "dateEnglish",
	tooltipFromNow = false,
}: OptionalDateCellProps) {
	if(!value) return <Presence>{ null }</Presence>

	return (
		<DateTimeFormatter
			format={ format }
			tooltipFormats={ tooltipFromNow ? ["fromNow"] : undefined }
		>
			{ value }
		</DateTimeFormatter>
	)
}
