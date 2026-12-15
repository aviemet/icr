import { DateTimeFormatter } from "@/components/Formatters"

interface DateRangeMetaProps {
	starts: string | Date | null | undefined
	ends: string | Date | null | undefined
	currentLabel: string
}

export function DateRangeMeta({ starts, ends, currentLabel }: DateRangeMetaProps) {
	return (
		<span>
			{ starts ? <DateTimeFormatter>{ starts }</DateTimeFormatter> : "-" }
			{ " - " }
			{ ends ? <DateTimeFormatter>{ ends }</DateTimeFormatter> : currentLabel }
		</span>
	)
}
