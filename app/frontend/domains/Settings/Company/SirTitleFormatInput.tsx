import clsx from "clsx"
import { useMemo, useRef } from "react"
import { useTranslation } from "react-i18next"

import { Badge, Box, Code, Group, Paper } from "@/components"
import { useFormField } from "@/components/Form"
import { TextInput } from "@/components/Inputs"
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
	const [inputValue, setInputValue] = useFormField("settings.sir_title_format")
	const inputRef = useRef<HTMLInputElement>(null)

	const dateFormatExamples = [
		{ label: t("views.settings.company.sir_title_incident_date"), format: "{incident_date:MMMM D, YYYY}" },
		{ label: t("views.settings.company.sir_title_incident_time"), format: "{incident_time:h:mm A}" },
		{ label: t("views.settings.company.sir_title_report_date"), format: "{report_date:YYYY-MM-DD}" },
	] as const

	const previewText = useMemo(
		() => formatSirTitle(String(inputValue ?? ""), SAMPLE_INCIDENT_AT, SAMPLE_REPORT_ON, SAMPLE_DATA),
		[inputValue],
	)

	const insertVariable = (variable: string) => {
		const input = inputRef.current
		const value = `{${variable}}`
		const current = String(inputValue ?? "")
		const cursorPos = input ? (input.selectionStart ?? current.length) : current.length
		const next = current.slice(0, cursorPos) + value + current.slice(cursorPos)
		setInputValue(next)
		setTimeout(() => {
			input?.focus()
			input?.setSelectionRange(cursorPos + value.length, cursorPos + value.length)
		}, 0)
	}

	return (
		<>
			<TextInput
				ref={ inputRef }
				id="sir_title_format"
				label={ t("views.settings.company.sir_title_format_label") }
				name="settings.sir_title_format"
				placeholder="SIR - {client_name} - {incident_date:MMMM D, YYYY} - {regional_center}"
				disableAutofill
			/>

			<Group mt="sm">
				<Box>{ t("views.settings.company.sir_title_example_result") }</Box>
				<Box>{ previewText }</Box>
			</Group>

			<Paper mt="sm">
				{ t("views.settings.company.sir_title_help_prefix") }
				{ " " }
				<Code>&#123;&#125;</Code>
				{ " " }
				{ t("views.settings.company.sir_title_help_suffix") }
			</Paper>

			<Box mt="sm">
				<Box mb="sm">{ t("views.settings.company.sir_title_fields") }</Box>
				{ ALLOWED_TEMPLATE_VARS.map((variable) => (
					<Badge
						key={ variable }
						m="sm"
						onClick={ () => insertVariable(variable) }
						className={ clsx(classes.templateBadge) }
					>
						{ `{${variable}}` }
					</Badge>
				)) }

				<Box mt="lg" mb="sm">{ t("views.settings.company.sir_title_date_formats") }</Box>
				{ dateFormatExamples.map(({ label, format }) => (
					<Badge
						key={ format }
						m="sm"
						onClick={ () => insertVariable(format.slice(1, -1)) }
						className={ clsx(classes.templateBadge) }
					>
						{ format }
						<Box component="span" ml="xs" style={ { opacity: 0.7 } }>({ label })</Box>
					</Badge>
				)) }
			</Box>
		</>
	)
}
