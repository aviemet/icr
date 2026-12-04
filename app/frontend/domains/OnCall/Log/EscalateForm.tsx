import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { ClientsDropdown, EmployeesDropdown } from "@/components/Inputs/Dropdowns"
import { Routes } from "@/lib"

interface EscalateFormProps {
	logEntry: Schema.OnCallLogEntry
}

export function EscalateForm({ logEntry }: EscalateFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ Routes.escalateOnCallLogEntry(logEntry.id) }
			method="post"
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
					<EmployeesDropdown
						name="reported_to_employee_id"
						label={ t("views.on_call.log.escalate.reported_to") }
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
