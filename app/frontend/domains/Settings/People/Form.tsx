import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { TextInput } from "@/components/Inputs"
import { type HTTPVerb } from "@/lib"

type PersonFormData = {
	person: Schema.PeopleFormData
}

export interface PersonFormProps {
	to: string
	method?: HTTPVerb
	person: Schema.PeopleFormData
}

export function PersonForm({ method = "post", to, person, ...props }: PersonFormProps) {
	const { t } = useTranslation()

	return (
		<Form<PersonFormData>
			action={ to }
			initialData={ { person } }
			method={ method }
			{ ...props }
		>
			<Grid>
				<Grid.Col span={ { xs: 12, sm: 4 } }>
					<TextInput name="person.first_name" label={ t("views.common.person.first_name") } />
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 4 } }>
					<TextInput name="person.middle_name" label={ t("views.common.person.middle_name") } />
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 4 } }>
					<TextInput name="person.last_name" label={ t("views.common.person.last_name") } />
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6 } }>
					<TextInput name="person.nick_name" label={ t("views.common.person.nick_name") } />
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<Submit>
						{ person.id
							? t("views.settings.people.update")
							: t("views.settings.people.create") }
					</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}
