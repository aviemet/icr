import clsx from "clsx"
import dayjs from "dayjs"
import { useMemo, useRef } from "react"
import { useTranslation } from "react-i18next"

import { ActionIcon, Badge, Box, Code, FormattedTitle, Group, Paper, Tooltip } from "@/components"
import { useFormField } from "@/components/Form"
import { BoldIcon, ItalicIcon, UnderlineIcon } from "@/components/Icons"
import { TextInput } from "@/components/Inputs"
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
	const [inputValue, setInputValue] = useFormField("settings.shift_title_format")
	const inputRef = useRef<HTMLInputElement>(null)

	const timeFormatExamples = [
		{ label: t("views.settings.calendar.shift_title_start_time"), format: "{start:h:mma}" },
		{ label: t("views.settings.calendar.shift_title_end_time"), format: "{end:h:mma}" },
	] as const

	const previewText = useMemo(
		() => formatEventTitle(String(inputValue ?? ""), new Date(), dayjs().add(4, "hours").toDate(), SAMPLE_DATA),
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

	const textFormats = [
		{ tag: "b", label: t("views.settings.calendar.shift_title_bold"), Icon: BoldIcon },
		{ tag: "i", label: t("views.settings.calendar.shift_title_italic"), Icon: ItalicIcon },
		{ tag: "u", label: t("views.settings.calendar.shift_title_underline"), Icon: UnderlineIcon },
	] as const

	const wrapSelection = (tag: typeof textFormats[number]["tag"]) => {
		const input = inputRef.current
		const current = String(inputValue ?? "")
		const selectionStart = input ? (input.selectionStart ?? current.length) : current.length
		const selectionEnd = input ? (input.selectionEnd ?? selectionStart) : selectionStart
		const open = `[${tag}]`
		const close = `[/${tag}]`
		const next = current.slice(0, selectionStart)
			+ open
			+ current.slice(selectionStart, selectionEnd)
			+ close
			+ current.slice(selectionEnd)
		const caretStart = selectionStart + open.length
		const caretEnd = selectionEnd + open.length
		setInputValue(next)
		setTimeout(() => {
			input?.focus()
			input?.setSelectionRange(caretStart, caretEnd)
		}, 0)
	}

	return (
		<>
			<TextInput
				ref={ inputRef }
				id="shift_title_format-search"
				label={ t("views.settings.calendar.shift_title_format_label") }
				name="settings.shift_title_format"
				value={ String(inputValue ?? "") }
				onChange={ (e) => setInputValue(e.target.value) }
				placeholder="{start:h:mma - {end:h:mma}: {full_name}"
				disableAutofill
			/>

			<Group mt="sm">
				<Box>{ t("views.settings.calendar.shift_title_example_result") }</Box>
				<Box><FormattedTitle text={ previewText } /></Box>
			</Group>

			<Paper mt="sm">
				{ t("views.settings.calendar.shift_title_help_prefix") }
				{ " " }
				<Code>&#123;&#125;</Code>
				{ " " }
				{ t("views.settings.calendar.shift_title_help_suffix") }
			</Paper>

			<Box mt="sm">
				<Box mb="sm">{ t("views.settings.calendar.shift_title_employee_info") }</Box>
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

				<Box mt="lg" mb="sm">{ t("views.settings.calendar.shift_title_text_formats") }</Box>
				<Group gap="xs" ml="sm">
					{ textFormats.map(({ tag, label, Icon }) => (
						<Tooltip key={ tag } label={ label }>
							<ActionIcon
								variant="default"
								aria-label={ label }
								onMouseDown={ (event) => event.preventDefault() }
								onClick={ () => wrapSelection(tag) }
							>
								<Icon />
							</ActionIcon>
						</Tooltip>
					)) }
				</Group>

				<Box mt="lg" mb="sm">{ t("views.settings.calendar.shift_title_time_formats") }</Box>
				{ timeFormatExamples.map(({ label, format }) => (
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
