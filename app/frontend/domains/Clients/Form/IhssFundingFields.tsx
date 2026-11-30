import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { useFormField } from "@/components/Form"
import { NumberInput, Switch, Textarea } from "@/components/Inputs"

export function IhssFundingFields() {
	const { t } = useTranslation()
	const [, setAuthorizedHours] = useFormField("client.ihss_authorized_hours")
	const [, setNotes] = useFormField("client.ihss_notes")
	const [hasIhss, setHasIhss] = useState(true)

	return (
		<>
			<Grid.Col span={ 12 }>
				<Switch
					label={ t("views.clients.form.has_ihss") }
					checked={ hasIhss }
					onChange={ (event) => {
						const nextHasIhss = event.currentTarget.checked
						setHasIhss(nextHasIhss)
						if(!nextHasIhss) {
							setAuthorizedHours("")
							setNotes("")
						}
					} }
				/>
			</Grid.Col>
			{ hasIhss && (
				<>
					<Grid.Col span={ { xxs: 12, sm: 4 } }>
						<NumberInput
							name="client.ihss_authorized_hours"
							label={ t("views.clients.form.ihss_authorized_hours") }
							decimalScale={ 2 }
						/>
					</Grid.Col>
					<Grid.Col span={ 12 }>
						<Textarea
							name="client.ihss_notes"
							label={ t("views.clients.form.ihss_notes") }
							minRows={ 2 }
						/>
					</Grid.Col>
				</>
			) }
		</>
	)
}
