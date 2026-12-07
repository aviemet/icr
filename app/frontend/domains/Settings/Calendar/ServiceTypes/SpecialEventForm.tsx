import { useTranslation } from "react-i18next"

import { Box, Button, Group, Stack } from "@/components"
import { Form, Submit } from "@/components/Form"
import {
	specialEventSettingKey,
	type SpecialEventPrefix,
	type SpecialEventSettingKey,
} from "@/features/CalendarSchedule"
import { Routes } from "@/lib"

import { EventAdornmentPreview } from "./EventAdornmentPreview"
import { OptionalColorField } from "./OptionalColorField"
import { ServiceTypeFlagSection } from "./ServiceTypeFlagSection"
import * as classes from "./ServiceTypes.css"

type SpecialEventFormData = {
	settings: Partial<Record<SpecialEventSettingKey, string>>
}

interface SpecialEventFormProps {
	prefix: SpecialEventPrefix
	settings: Schema.Setting
	title: string
	color: string
	onCancel: () => void
}

export function SpecialEventForm({ prefix, settings, title, color, onCancel }: SpecialEventFormProps) {
	const { t } = useTranslation()

	const keys = {
		borderLeft: specialEventSettingKey(prefix, "border_left"),
		barLeft: specialEventSettingKey(prefix, "bar_left"),
		barRight: specialEventSettingKey(prefix, "bar_right"),
	}
	const initialData: SpecialEventFormData = {
		settings: {
			[keys.borderLeft]: settings[keys.borderLeft],
			[keys.barLeft]: settings[keys.barLeft],
			[keys.barRight]: settings[keys.barRight],
		},
	}

	return (
		<Form<SpecialEventFormData>
			action={ Routes.settingsCalendar() }
			method="patch"
			initialData={ initialData }
		>
			<Stack>
				<ServiceTypeFlagSection title={ t("views.settings.calendar.service_types_section_appearance") }>
					<Box className={ classes.flagRow } py="sm">
						<EventAdornmentPreview
							title={ title }
							color={ color }
							fieldNames={ {
								borderLeft: `settings.${ keys.borderLeft }`,
								barLeft: `settings.${ keys.barLeft }`,
								barRight: `settings.${ keys.barRight }`,
							} }
						/>
					</Box>
					<OptionalColorField
						name={ `settings.${ keys.barLeft }` }
						label={ t("views.settings.calendar.service_types_bar_left_label") }
						description={ t("views.settings.calendar.service_types_bar_left_description") }
						initialValue={ settings[keys.barLeft] }
					/>
					<OptionalColorField
						name={ `settings.${ keys.barRight }` }
						label={ t("views.settings.calendar.service_types_bar_right_label") }
						description={ t("views.settings.calendar.service_types_bar_right_description") }
						initialValue={ settings[keys.barRight] }
					/>
					<OptionalColorField
						name={ `settings.${ keys.borderLeft }` }
						label={ t("views.settings.calendar.service_types_border_left_label") }
						description={ t("views.settings.calendar.service_types_border_left_description") }
						initialValue={ settings[keys.borderLeft] }
					/>
				</ServiceTypeFlagSection>

				<Group>
					<Submit>{ t("views.settings.calendar.special_events_save") }</Submit>
					<Button variant="subtle" onClick={ onCancel }>
						{ t("views.settings.calendar.service_types_cancel") }
					</Button>
				</Group>
			</Stack>
		</Form>
	)
}
