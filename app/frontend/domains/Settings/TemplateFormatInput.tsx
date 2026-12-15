import clsx from "clsx"
import { useRef } from "react"

import { ActionIcon, Badge, Box, Code, Group, Paper, Tooltip } from "@/components"
import { useFormField } from "@/components/Form"
import { TextInput } from "@/components/Inputs"

interface TemplateFormatVariable {
	variable: string
}

interface TemplateFormatInsert {
	label: string
	format: string
}

interface TemplateFormatAction {
	key: string
	label: string
	Icon: React.ComponentType
	onClick: () => void
}

interface TemplateFormatInputProps {
	name: string
	inputId: string
	label: string
	placeholder: string
	preview: React.ReactNode
	previewPrefix: string
	helpPrefix: string
	helpSuffix: string
	variablesHeading: string
	variables: readonly TemplateFormatVariable[]
	insertsHeading: string
	inserts: readonly TemplateFormatInsert[]
	formatActionsHeading?: string
	formatActions?: readonly Omit<TemplateFormatAction, "onClick">[]
	badgeClassName: string
}

export function TemplateFormatInput({
	name,
	inputId,
	label,
	placeholder,
	preview,
	previewPrefix,
	helpPrefix,
	helpSuffix,
	variablesHeading,
	variables,
	insertsHeading,
	inserts,
	formatActionsHeading,
	formatActions,
	badgeClassName,
}: TemplateFormatInputProps) {
	const [inputValue, setInputValue] = useFormField(name)
	const inputRef = useRef<HTMLInputElement>(null)

	const wrapSelection = (tag: string) => {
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
				id={ inputId }
				label={ label }
				name={ name }
				placeholder={ placeholder }
				disableAutofill
			/>

			<Group mt="sm">
				<Box>{ previewPrefix }</Box>
				<Box>{ preview }</Box>
			</Group>

			<Paper mt="sm">
				{ helpPrefix }
				{ " " }
				<Code>&#123;&#125;</Code>
				{ " " }
				{ helpSuffix }
			</Paper>

			<Box mt="sm">
				<Box mb="sm">{ variablesHeading }</Box>
				{ variables.map(({ variable }) => (
					<Badge
						key={ variable }
						m="sm"
						onClick={ () => insertVariable(variable) }
						className={ clsx(badgeClassName) }
					>
						{ `{${variable}}` }
					</Badge>
				)) }

				{ formatActions && formatActionsHeading && (
					<>
						<Box mt="lg" mb="sm">{ formatActionsHeading }</Box>
						<Group gap="xs" ml="sm">
							{ formatActions.map(({ key, label: actionLabel, Icon }) => (
								<Tooltip key={ key } label={ actionLabel }>
									<ActionIcon
										variant="default"
										aria-label={ actionLabel }
										onMouseDown={ (event) => event.preventDefault() }
										onClick={ () => wrapSelection(key) }
									>
										<Icon />
									</ActionIcon>
								</Tooltip>
							)) }
						</Group>
					</>
				) }

				<Box mt="lg" mb="sm">{ insertsHeading }</Box>
				{ inserts.map(({ label: insertLabel, format }) => (
					<Badge
						key={ format }
						m="sm"
						onClick={ () => insertVariable(format.slice(1, -1)) }
						className={ clsx(badgeClassName) }
					>
						{ format }
						<Box component="span" ml="xs" style={ { opacity: 0.7 } }>({ insertLabel })</Box>
					</Badge>
				)) }
			</Box>
		</>
	)
}
