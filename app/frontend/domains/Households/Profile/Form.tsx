import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Grid, Group } from "@/components"
import { Form, Submit } from "@/components/Form"
import { TextInput } from "@/components/Inputs"
import {
	DefinitionItem,
	DefinitionList,
	FormBandStack,
	ShowEditPanel,
} from "@/features"
import { Routes } from "@/lib"
import { useRecordCanUpdate } from "@/lib/hooks"

interface HouseholdProfileFormProps {
	household: Schema.HouseholdsShow
}

export function HouseholdProfileForm({ household }: HouseholdProfileFormProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const [editing, setEditing] = useState(false)

	return (
		<FormBandStack>
			<ShowEditPanel
				title={ t("views.households.form.household_details") }
				canUpdate={ canUpdate }
				editing={ editing }
				onEdit={ () => setEditing(true) }
				onCancel={ () => setEditing(false) }
				view={ (
					<DefinitionList>
						<DefinitionItem
							label={ t("views.households.show.profile.name") }
							value={ household.name }
						/>
					</DefinitionList>
				) }
				edit={ (
					<Form
						action={ Routes.household(household.slug) }
						method="put"
						onSuccess={ () => setEditing(false) }
						initialData={ {
							tab: "profile",
							household: {
								name: household.name,
							},
						} }
					>
						<Grid>
							<Grid.Col span={ { xxs: 12, sm: 6 } }>
								<TextInput
									name="household.name"
									label={ t("views.households.show.profile.name") }
									required
								/>
							</Grid.Col>
						</Grid>
						<Group justify="flex-end" mt="md">
							<Submit>{ t("views.households.form.update") }</Submit>
						</Group>
					</Form>
				) }
			/>
		</FormBandStack>
	)
}
