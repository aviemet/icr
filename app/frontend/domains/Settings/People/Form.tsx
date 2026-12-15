import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { PersonNameFields } from "@/features"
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
				<PersonNameFields prefix="person" includeNickName span={ { xs: 12, sm: 4 } } />
				<Grid.Col span={ 12 }>
					<Submit>
						{ t("views.settings.people.update") }
					</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}
