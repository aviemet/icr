import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { DateTimeInput, TextInput, Textarea } from "@/components/Inputs"
import { ClientsDropdown } from "@/components/Inputs/Dropdowns"
import { type HTTPVerb } from "@/lib"

type LogEntryFormData = {
	log_entry: {
		occurred_at: string
		caller_name: string
		client_id: string
		summary: string
		action_taken: string
	}
}

export interface LogEntryFormProps {
	to: string
	method: HTTPVerb
	logEntry?: Schema.OnCallLogEntry
}

export function LogEntryForm({ to, method, logEntry }: LogEntryFormProps) {
	const { t } = useTranslation()

	return (
		<Form<LogEntryFormData>
			action={ to }
			method={ method }
			initialData={ {
				log_entry: {
					occurred_at: logEntry?.occurred_at ?? "",
					caller_name: logEntry?.caller_name ?? "",
					client_id: logEntry?.client_id ?? "",
					summary: logEntry?.summary ?? "",
					action_taken: logEntry?.action_taken ?? "",
				},
			} }
		>
			<Grid>
				<Grid.Col span={ { xs: 12, sm: 6 } }>
					<DateTimeInput
						name="log_entry.occurred_at"
						label={ t("views.on_call.log.form.occurred_at") }
						required
					/>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6 } }>
					<TextInput
						name="log_entry.caller_name"
						label={ t("views.on_call.log.form.caller_name") }
						required
					/>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6 } }>
					<ClientsDropdown
						name="log_entry.client_id"
						label={ t("views.on_call.log.form.client") }
					/>
				</Grid.Col>
				<Grid.Col>
					<Textarea
						name="log_entry.summary"
						label={ t("views.on_call.log.form.summary") }
						minRows={ 3 }
						required
					/>
				</Grid.Col>
				<Grid.Col>
					<Textarea
						name="log_entry.action_taken"
						label={ t("views.on_call.log.form.action_taken") }
						minRows={ 2 }
					/>
				</Grid.Col>
				<Grid.Col>
					<Submit>
						{ logEntry ? t("views.on_call.log.form.save") : t("views.on_call.log.form.create") }
					</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}
