import { router } from "@inertiajs/react"
import { Select, TextInput, Textarea } from "@mantine/core"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Grid, Group, Stack } from "@/components"
import { DateInput } from "@/components/Inputs"
import { Routes } from "@/lib"

interface ServiceLogFormProps {
	clientSlug: string
	serviceLog?: Schema.ClientServiceLogsPersisted
	onClose: () => void
}

const LOG_TYPE_OPTIONS = [
	{ value: "client_connect", label: "Client Connect" },
	{ value: "qa", label: "QA" },
	{ value: "assessment", label: "Assessment" },
]

const STATUS_OPTIONS = [
	{ value: "open", label: "Open" },
	{ value: "completed", label: "Completed" },
	{ value: "follow_up_needed", label: "Follow-Up Needed" },
]

export function ServiceLogForm({ clientSlug, serviceLog, onClose }: ServiceLogFormProps) {
	const { t } = useTranslation()
	const today = new Date().toISOString().slice(0, 10)
	const [logType, setLogType] = useState<string>(serviceLog?.log_type ?? "client_connect")
	const [occurredOn, setOccurredOn] = useState(serviceLog?.occurred_on ? String(serviceLog.occurred_on) : today)
	const [title, setTitle] = useState(serviceLog?.title ?? "")
	const [status, setStatus] = useState<string>(serviceLog?.status ?? "completed")
	const [followUpOn, setFollowUpOn] = useState(serviceLog?.follow_up_on ? String(serviceLog.follow_up_on) : "")
	const [summary, setSummary] = useState(serviceLog?.summary ?? "")
	const [actionItems, setActionItems] = useState(serviceLog?.action_items ?? "")
	const [submitting, setSubmitting] = useState(false)

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault()
		setSubmitting(true)

		const payload = {
			service_log: {
				log_type: logType,
				occurred_on: occurredOn,
				title,
				status,
				follow_up_on: followUpOn || null,
				summary,
				action_items: actionItems,
			},
		}

		const options = {
			preserveScroll: true,
			onFinish: () => setSubmitting(false),
			onSuccess: () => onClose(),
		}

		if(serviceLog) {
			router.patch(Routes.clientServiceLog(clientSlug, serviceLog.id), payload, options)
		} else {
			router.post(Routes.clientServiceLogs(clientSlug), payload, options)
		}
	}

	return (
		<form onSubmit={ handleSubmit }>
			<Stack gap="md">
				<Grid>
					<Grid.Col span={ { xs: 12, sm: 4 } }>
						<Select
							label={ t("views.clients.show.service_planning.log_type") }
							data={ LOG_TYPE_OPTIONS }
							value={ logType }
							onChange={ value => setLogType(value ?? "client_connect") }
							allowDeselect={ false }
						/>
					</Grid.Col>
					<Grid.Col span={ { xs: 12, sm: 4 } }>
						<DateInput
							label={ t("views.clients.show.service_planning.occurred_on") }
							value={ occurredOn || null }
							onChange={ value => setOccurredOn(typeof value === "string" ? value : value instanceof Date ? value.toISOString().slice(0, 10) : "") }
							required
						/>
					</Grid.Col>
					<Grid.Col span={ { xs: 12, sm: 4 } }>
						<Select
							label={ t("views.clients.show.service_planning.status") }
							data={ STATUS_OPTIONS }
							value={ status }
							onChange={ value => setStatus(value ?? "completed") }
							allowDeselect={ false }
						/>
					</Grid.Col>
					<Grid.Col span={ { xs: 12, sm: 8 } }>
						<TextInput
							label={ t("views.clients.show.service_planning.log_title") }
							value={ title }
							onChange={ event => setTitle(event.currentTarget.value) }
							required
						/>
					</Grid.Col>
					<Grid.Col span={ { xs: 12, sm: 4 } }>
						<DateInput
							label={ t("views.clients.show.service_planning.follow_up_on") }
							value={ followUpOn || null }
							onChange={ value => setFollowUpOn(typeof value === "string" ? value : value instanceof Date ? value.toISOString().slice(0, 10) : "") }
							clearable
						/>
					</Grid.Col>
					<Grid.Col span={ 12 }>
						<Textarea
							label={ t("views.clients.show.service_planning.summary") }
							value={ summary }
							onChange={ event => setSummary(event.currentTarget.value) }
							minRows={ 3 }
						/>
					</Grid.Col>
					<Grid.Col span={ 12 }>
						<Textarea
							label={ t("views.clients.show.service_planning.action_items") }
							value={ actionItems }
							onChange={ event => setActionItems(event.currentTarget.value) }
							minRows={ 2 }
						/>
					</Grid.Col>
				</Grid>
				<Group justify="flex-end">
					<Button type="button" variant="default" onClick={ onClose }>
						{ t("views.common.cancel") }
					</Button>
					<Button type="submit" loading={ submitting }>
						{ serviceLog ? t("views.common.save") : t("views.clients.show.service_planning.add_log") }
					</Button>
				</Group>
			</Stack>
		</form>
	)
}
