import { useMemo } from "react"
import { useTranslation } from "react-i18next"

import { useFormField } from "@/components/Form"
import { TemplateFormatInput } from "@/domains/Settings/TemplateFormatInput"
import { formatSirTitle } from "@/lib"

import * as classes from "./SirTitleFormatInput.css"

const ALLOWED_TEMPLATE_VARS = [
	"client_name",
	"first_name",
	"last_name",
	"first_initial",
	"last_initial",
	"client_uci",
	"regional_center",
] as const

const SAMPLE_DATA = {
	client_name: "John Smith",
	first_name: "John",
	last_name: "Smith",
	first_initial: "J",
	last_initial: "S",
	client_uci: "1234567",
	regional_center: "Regional Center of the East Bay",
} as const

const SAMPLE_INCIDENT_AT = new Date(2026, 11, 9, 15, 15)
const SAMPLE_REPORT_ON = new Date(2026, 11, 10)

export function SirTitleFormatInput() {
	const { t } = useTranslation()
	const [inputValue] = useFormField("settings.sir_title_format")

	const previewText = useMemo(
		() => formatSirTitle(String(inputValue ?? ""), SAMPLE_INCIDENT_AT, SAMPLE_REPORT_ON, SAMPLE_DATA),
		[inputValue],
	)

	return (
		<TemplateFormatInput
			name="settings.sir_title_format"
			inputId="sir_title_format"
			label={ t("views.settings.company.sir_title_format_label") }
			placeholder="SIR - {client_name} - {incident_date:MMMM D, YYYY} - {regional_center}"
			preview={ previewText }
			previewPrefix={ t("views.settings.company.sir_title_example_result") }
			helpPrefix={ t("views.settings.company.sir_title_help_prefix") }
			helpSuffix={ t("views.settings.company.sir_title_help_suffix") }
			variablesHeading={ t("views.settings.company.sir_title_fields") }
			variables={ ALLOWED_TEMPLATE_VARS.map(variable => ({ variable })) }
			insertsHeading={ t("views.settings.company.sir_title_date_formats") }
			inserts={ [
				{ label: t("views.settings.company.sir_title_incident_date"), format: "{incident_date:MMMM D, YYYY}" },
				{ label: t("views.settings.company.sir_title_incident_time"), format: "{incident_time:h:mm A}" },
				{ label: t("views.settings.company.sir_title_report_date"), format: "{report_date:YYYY-MM-DD}" },
			] }
			badgeClassName={ classes.templateBadge }
		/>
	)
}
