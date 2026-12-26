import { router } from "@inertiajs/react"
import { Button, Grid, Group, Select, Stack, Textarea, TextInput } from "@mantine/core"
import { FormEvent, useState } from "react"
import { useTranslation } from "react-i18next"

import { MissedVisitRecord } from "./clockApi"
import { toLocalDateTimeInput } from "./clockTime"

interface MissedVisitFormProps {
	visit: MissedVisitRecord
	revisionReasons: string[]
	submitHref: string
	submitLabel: string
	/** The employee explains their own times. A reviewer gives a reason only. */
	withNote: boolean
	onCancel: () => void
}

export function MissedVisitForm({ visit, revisionReasons, submitHref, submitLabel, withNote, onCancel }: MissedVisitFormProps) {
	const { t } = useTranslation()
	const [processing, setProcessing] = useState(false)
	const [start, setStart] = useState(toLocalDateTimeInput(visit.starts_at))
	const [end, setEnd] = useState(toLocalDateTimeInput(visit.ends_at))
	const [reason, setReason] = useState<string | null>(null)
	const [note, setNote] = useState("")

	const canSubmit = start !== "" && end !== "" && reason !== null

	const handleSubmit = (event: FormEvent) => {
		event.preventDefault()
		if(!canSubmit) return

		router.post(submitHref, {
			starts_at: new Date(start).toISOString(),
			ends_at: new Date(end).toISOString(),
			revision_reason_code: reason,
			...(withNote ? { note: note.trim() } : {}),
		}, {
			preserveScroll: true,
			onStart: () => setProcessing(true),
			onFinish: () => setProcessing(false),
		})
	}

	return (
		<form onSubmit={ handleSubmit }>
			<Stack gap="sm">
				<Grid>
					<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
						<TextInput
							type="datetime-local"
							label={ t("views.evv.missed.actual_start") }
							value={ start }
							onChange={ (event) => setStart(event.currentTarget.value) }
						/>
					</Grid.Col>
					<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
						<TextInput
							type="datetime-local"
							label={ t("views.evv.missed.actual_end") }
							value={ end }
							onChange={ (event) => setEnd(event.currentTarget.value) }
						/>
					</Grid.Col>
					<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
						<Select
							label={ t("views.evv.missed.reason") }
							data={ revisionReasons }
							value={ reason }
							onChange={ setReason }
						/>
					</Grid.Col>
					{ withNote && (
						<Grid.Col span={ 12 }>
							<Textarea
								label={ t("views.evv.missed.note") }
								value={ note }
								onChange={ (event) => setNote(event.currentTarget.value) }
							/>
						</Grid.Col>
					) }
				</Grid>
				<Group justify="flex-end">
					<Button variant="default" onClick={ onCancel }>{ t("views.evv.missed.cancel") }</Button>
					<Button type="submit" disabled={ !canSubmit } loading={ processing }>{ submitLabel }</Button>
				</Group>
			</Stack>
		</form>
	)
}
