import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { Select } from "@/components/Inputs"
import { ClientsDropdown } from "@/components/Inputs/Dropdowns"
import { Routes } from "@/lib"

export interface ReportedToEmployeeOption {
	value: string
	label: string
}

interface EscalateFormProps {
	logEntry: Schema.OnCallLogEntry
	reportedToEmployeeOptions: ReportedToEmployeeOption[]
}

export function EscalateForm({ logEntry, reportedToEmployeeOptions }: EscalateFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ Routes.escalateOnCallLogEntry(logEntry.id) }
			method="post"
			initialData={ {
				...(logEntry.client_id ? {} : { client_id: "" }),
				reported_to_employee_id: "",
			} }
		>
			<Grid>
				{ !logEntry.client_id && (
					<Grid.Col span={ { xs: 12, sm: 6 } }>
						<ClientsDropdown
							name="client_id"
							label={ t("views.on_call.log.escalate.client") }
							required
						/>
					</Grid.Col>
				) }
				<Grid.Col span={ { xs: 12, sm: 6 } }>
					<Select
						name="reported_to_employee_id"
						label={ t("views.on_call.log.escalate.reported_to") }
						options={ reportedToEmployeeOptions }
						searchable
						required
					/>
				</Grid.Col>
				<Grid.Col>
					<Submit>{ t("views.on_call.log.escalate.submit") }</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}
