import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { TextInput } from "@/components/Inputs"

interface PersonNameFieldsProps {
	prefix: string
	includeNickName?: boolean
	required?: boolean
	span?: { xxs?: number, xs?: number, sm?: number, md?: number, base?: number }
}

export function PersonNameFields({
	prefix,
	includeNickName = false,
	required = false,
	span = { xxs: 12, sm: 4 },
}: PersonNameFieldsProps) {
	const { t } = useTranslation()

	return (
		<>
			<Grid.Col span={ span }>
				<TextInput
					name={ `${prefix}.first_name` }
					label={ t("views.common.person.first_name") }
					required={ required }
				/>
			</Grid.Col>
			<Grid.Col span={ span }>
				<TextInput
					name={ `${prefix}.middle_name` }
					label={ t("views.common.person.middle_name") }
				/>
			</Grid.Col>
			<Grid.Col span={ span }>
				<TextInput
					name={ `${prefix}.last_name` }
					label={ t("views.common.person.last_name") }
					required={ required }
				/>
			</Grid.Col>
			{ includeNickName && (
				<Grid.Col span={ span }>
					<TextInput
						name={ `${prefix}.nick_name` }
						label={ t("views.common.person.nick_name") }
					/>
				</Grid.Col>
			) }
		</>
	)
}
