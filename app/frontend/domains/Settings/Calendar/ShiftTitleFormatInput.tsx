import dayjs from "dayjs"
import { useMemo } from "react"
import { useTranslation } from "react-i18next"

import { FormattedTitle } from "@/components"
import { useFormField } from "@/components/Form"
import { BoldIcon, ItalicIcon, UnderlineIcon } from "@/components/Icons"
import { TemplateFormatInput } from "@/domains/Settings/TemplateFormatInput"
import { formatEventTitle } from "@/lib"

import * as classes from "./CalendarForm.css"

const ALLOWED_TEMPLATE_VARS = [
	"first_name",
	"last_name",
	"full_name",
	"first_initial",
	"last_initial",
] as const

const SAMPLE_DATA: Record<typeof ALLOWED_TEMPLATE_VARS[number], string> = {
	first_name: "John",
	last_name: "Smith",
	full_name: "John Smith",
	first_initial: "J",
	last_initial: "S",
} as const

export function ShiftTitleFormatInput() {
	const { t } = useTranslation()
	const [inputValue] = useFormField("settings.shift_title_format")

	const previewText = useMemo(
		() => formatEventTitle(String(inputValue ?? ""), new Date(), dayjs().add(4, "hours").toDate(), SAMPLE_DATA),
		[inputValue],
	)

	return (
		<TemplateFormatInput
			name="settings.shift_title_format"
			inputId="shift_title_format-search"
			label={ t("views.settings.calendar.shift_title_format_label") }
			placeholder="{start:h:mma - {end:h:mma}: {full_name}"
			preview={ <FormattedTitle text={ previewText } /> }
			previewPrefix={ t("views.settings.calendar.shift_title_example_result") }
			helpPrefix={ t("views.settings.calendar.shift_title_help_prefix") }
			helpSuffix={ t("views.settings.calendar.shift_title_help_suffix") }
			variablesHeading={ t("views.settings.calendar.shift_title_employee_info") }
			variables={ ALLOWED_TEMPLATE_VARS.map(variable => ({ variable })) }
			insertsHeading={ t("views.settings.calendar.shift_title_time_formats") }
			inserts={ [
				{ label: t("views.settings.calendar.shift_title_start_time"), format: "{start:h:mma}" },
				{ label: t("views.settings.calendar.shift_title_end_time"), format: "{end:h:mma}" },
			] }
			formatActionsHeading={ t("views.settings.calendar.shift_title_text_formats") }
			formatActions={ [
				{ key: "b", label: t("views.settings.calendar.shift_title_bold"), Icon: BoldIcon },
				{ key: "i", label: t("views.settings.calendar.shift_title_italic"), Icon: ItalicIcon },
				{ key: "u", label: t("views.settings.calendar.shift_title_underline"), Icon: UnderlineIcon },
			] }
			badgeClassName={ classes.templateBadge }
		/>
	)
}
