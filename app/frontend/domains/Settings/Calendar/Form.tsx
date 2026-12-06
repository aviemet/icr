import { useTranslation } from "react-i18next"

import { Box, Grid, Information, Label, Stack, Text } from "@/components"
import { Form } from "@/components/Form"
import { Select, Switch } from "@/components/Inputs"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { SettingsSaveButton } from "@/domains/Settings/SettingsSaveButton"
import { FormBand, FormBandStack } from "@/features"
import { Routes } from "@/lib"

import { EventAccentColorInput } from "./EventAccentColorInput"
import { ShiftTitleFormatInput } from "./ShiftTitleFormatInput"

interface CalendarFormProps {
	settings: Schema.Setting
}

const splitEventsName = "settings.calendar_split_events_show_original_times"

export function CalendarForm({ settings }: CalendarFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ Routes.settingsCalendar() }
			method="patch"
			initialData={ { settings } }
		>
			<SettingsPageHeader
				title={ t("views.settings.calendar.title") }
				description={ t("views.settings.calendar.description") }
				actions={ <SettingsSaveButton /> }
			/>

			<FormBandStack>
				<FormBand
					title={ t("views.settings.calendar.month_layout_title") }
					description={ t("views.settings.calendar.month_layout_description") }
				>
					<Grid>
						<Grid.Col span={ 12 }>
							<Stack gap="xs">
								<Text size="sm">
									<strong>{ t("views.settings.calendar.strategy_split") }</strong>
									{ " - " }
									{ t("views.settings.calendar.strategy_split_help") }
								</Text>
								<Text size="sm">
									<strong>{ t("views.settings.calendar.strategy_stack") }</strong>
									{ " - " }
									{ t("views.settings.calendar.strategy_stack_help") }
								</Text>
								<Text size="sm">
									<strong>{ t("views.settings.calendar.strategy_span") }</strong>
									{ " - " }
									{ t("views.settings.calendar.strategy_span_help") }
								</Text>
							</Stack>
						</Grid.Col>

						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<Select
								name="settings.calendar_layout_style"
								label={ t("views.settings.calendar.strategy_label") }
								options={ [
									{ label: t("views.settings.calendar.strategy_split"), value: "split" },
									{ label: t("views.settings.calendar.strategy_stack"), value: "stack" },
									{ label: t("views.settings.calendar.strategy_span"), value: "span" },
								] }
							/>
						</Grid.Col>

						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<Box
								display="flex"
								style={ { alignItems: "center", gap: "0.25rem" } }
							>
								<Label htmlFor={ splitEventsName }>
									{ t("views.settings.calendar.split_times_label") }
								</Label>
								<Information position="top">
									{ t("views.settings.calendar.split_times_info") }
								</Information>
							</Box>
							<Switch
								id={ splitEventsName }
								name={ splitEventsName }
								wrapperProps={ { style: { display: "inline-block" } } }
							/>
						</Grid.Col>
					</Grid>
				</FormBand>

				<FormBand
					title={ t("views.settings.calendar.first_day_title") }
					description={ t("views.settings.calendar.first_day_description") }
				>
					<Grid>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<Select
								name="settings.first_day_of_week"
								label={ t("views.settings.calendar.first_day_label") }
								options={ [
									{ label: t("views.settings.calendar.first_day_sunday"), value: "0" },
									{ label: t("views.settings.calendar.first_day_monday"), value: "1" },
								] }
							/>
						</Grid.Col>
					</Grid>
				</FormBand>

				<FormBand
					title={ t("views.settings.calendar.event_colors_band_title") }
					description={ t("views.settings.calendar.event_colors_band_description") }
				>
					<Grid>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<EventAccentColorInput
								name="settings.open_shift_border_color"
								label={ t("views.settings.calendar.open_shift_border_color_label") }
							/>
						</Grid.Col>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<EventAccentColorInput
								name="settings.non_shift_event_border_color"
								label={ t("views.settings.calendar.non_shift_event_border_color_label") }
							/>
						</Grid.Col>
					</Grid>
				</FormBand>

				<FormBand
					title={ t("views.settings.calendar.shift_title_band_title") }
					description={ t("views.settings.calendar.shift_title_band_description") }
				>
					<Grid>
						<Grid.Col span={ { xs: 12, sm: 8, md: 8 } }>
							<ShiftTitleFormatInput />
						</Grid.Col>
					</Grid>
				</FormBand>
			</FormBandStack>
		</Form>
	)
}
