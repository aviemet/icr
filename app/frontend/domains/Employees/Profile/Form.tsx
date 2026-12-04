import { useTranslation } from "react-i18next"

import { Box, Button, Grid, Group, Stack, Tooltip } from "@/components"
import { Form, Submit, useFormField } from "@/components/Form"
import { DateTimeFormatter } from "@/components/Formatters"
import { RandomizeIcon } from "@/components/Icons"
import { ColorPickerInput, DateInput, LanguageInput, Textarea, TextInput } from "@/components/Inputs"
import { JobTitlesDropdown } from "@/components/Inputs/Dropdowns"
import {
	DefinitionItem,
	DefinitionList,
	FormBand,
	FormBandStack,
	ShowEditToggle,
} from "@/features"
import { Routes, generateRandomColor } from "@/lib"
import { useRecordCanUpdate } from "@/lib/hooks"
import { languageLabel } from "@/lib/languages"

interface EmployeeProfileFormProps {
	employee: Schema.EmployeesShow
}

export function EmployeeProfileForm({ employee }: EmployeeProfileFormProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()

	return (
		<ShowEditToggle canUpdate={ canUpdate }>
			{ ({ editing, controls }) => (
				<Stack gap="lg">
					{ controls && (
						<Group justify="flex-end">{ controls }</Group>
					) }
					{ editing
						? (
							<Form
								action={ Routes.employee(employee.slug) }
								method="put"
								initialData={ {
									tab: "profile",
									employee: {
										number: employee.number ?? "",
										color: employee.color ?? "",
										preferred_language: employee.preferred_language ?? "",
										communication_notes: employee.communication_notes ?? "",
										active_at: employee.active_at ?? "",
										inactive_at: employee.inactive_at ?? "",
										eligible_for_hire: employee.eligible_for_hire,
										job_title_id: employee.job_title?.id ?? "",
										person: {
											id: employee.person.id,
											first_name: employee.person.first_name,
											middle_name: employee.person.middle_name ?? "",
											last_name: employee.person.last_name,
											nick_name: employee.person.nick_name ?? "",
											dob: employee.person.dob ?? "",
										},
									},
								} }
							>
								<ProfileFields />
								<Group justify="flex-end" mt="md">
									<Submit>{ t("views.employees.show.profile.save") }</Submit>
								</Group>
							</Form>
						)
						: (
							<FormBandStack>
								<FormBand title={ t("views.employees.show.profile.basic_info") }>
									<DefinitionList>
										<DefinitionItem label={ t("views.common.person.first_name") } value={ employee.person.first_name } />
										<DefinitionItem label={ t("views.common.person.middle_name") } value={ employee.person.middle_name } />
										<DefinitionItem label={ t("views.common.person.last_name") } value={ employee.person.last_name } />
										<DefinitionItem label={ t("views.common.person.nick_name") } value={ employee.person.nick_name } />
										<DefinitionItem
											label={ t("views.common.person.dob") }
											value={ employee.person.dob
												? <DateTimeFormatter>{ employee.person.dob }</DateTimeFormatter>
												: null }
										/>
										<DefinitionItem label={ t("views.employees.show.profile.fields.employee_number") } value={ employee.number } />
									</DefinitionList>
								</FormBand>

								<FormBand title={ t("views.employees.show.profile.employment") }>
									<DefinitionList>
										<DefinitionItem
											label={ t("views.employees.show.profile.fields.job_title") }
											value={ employee.job_title ? String(employee.job_title.name) : null }
										/>
										<DefinitionItem
											label={ t("views.employees.show.profile.fields.calendar_color") }
											value={ employee.color
												? (
													<Group gap="xs">
														<Box
															w={ 16 }
															h={ 16 }
															style={ {
																borderRadius: 4,
																backgroundColor: employee.color,
															} }
														/>
														<span>{ employee.color }</span>
													</Group>
												)
												: null }
										/>
										<DefinitionItem
											label={ t("views.employees.show.profile.fields.hire_date") }
											value={ employee.active_at
												? <DateTimeFormatter>{ employee.active_at }</DateTimeFormatter>
												: null }
										/>
										<DefinitionItem
											label={ t("views.employees.show.profile.fields.end_date") }
											value={ employee.inactive_at
												? <DateTimeFormatter>{ employee.inactive_at }</DateTimeFormatter>
												: null }
										/>
									</DefinitionList>
								</FormBand>

								<FormBand title={ t("views.employees.show.profile.communication") }>
									<DefinitionList>
										<DefinitionItem label={ t("views.common.language.preferred") } value={ languageLabel(employee.preferred_language) } />
										<DefinitionItem label={ t("views.common.language.communication_notes") } value={ employee.communication_notes } fullWidth />
									</DefinitionList>
								</FormBand>
							</FormBandStack>
						) }
				</Stack>
			) }
		</ShowEditToggle>
	)
}

function ProfileFields() {
	const { t } = useTranslation()
	const [color, setColor] = useFormField("employee.color")

	return (
		<FormBandStack>
			<FormBand title={ t("views.employees.show.profile.basic_info") }>
				<Grid>
					<Grid.Col span={ { xxs: 12, sm: 4 } }>
						<TextInput name="employee.person.first_name" label={ t("views.common.person.first_name") } />
					</Grid.Col>
					<Grid.Col span={ { xxs: 12, sm: 4 } }>
						<TextInput name="employee.person.middle_name" label={ t("views.common.person.middle_name") } />
					</Grid.Col>
					<Grid.Col span={ { xxs: 12, sm: 4 } }>
						<TextInput name="employee.person.last_name" label={ t("views.common.person.last_name") } />
					</Grid.Col>
					<Grid.Col span={ { xxs: 12, sm: 4 } }>
						<TextInput name="employee.person.nick_name" label={ t("views.common.person.nick_name") } />
					</Grid.Col>
					<Grid.Col span={ { xxs: 12, sm: 4 } }>
						<DateInput name="employee.person.dob" label={ t("views.common.person.dob") } />
					</Grid.Col>
					<Grid.Col span={ { xxs: 12, sm: 4 } }>
						<TextInput name="employee.number" label={ t("views.employees.show.profile.fields.employee_number") } />
					</Grid.Col>
				</Grid>
			</FormBand>

			<FormBand title={ t("views.employees.show.profile.employment") }>
				<Grid>
					<Grid.Col span={ { xxs: 12, sm: 6 } }>
						<JobTitlesDropdown name="employee.job_title_id" />
					</Grid.Col>
					<Grid.Col span={ { xxs: 12, sm: 6 } }>
						<ColorPickerInput
							name="employee.color"
							label={ t("views.employees.show.profile.fields.calendar_color") }
							value={ typeof color === "string" ? color : undefined }
							onChange={ (value: string) => setColor(value) }
						>
							<Tooltip label={ t("views.common.actions.random") } position="right-end">
								<Button variant="transparent" mx={ 0 } px="xxs" onClick={ () => setColor(generateRandomColor()) }>
									<RandomizeIcon />
								</Button>
							</Tooltip>
						</ColorPickerInput>
					</Grid.Col>
					<Grid.Col span={ { xxs: 12, sm: 6 } }>
						<DateInput name="employee.active_at" label={ t("views.employees.show.profile.fields.hire_date") } />
					</Grid.Col>
					<Grid.Col span={ { xxs: 12, sm: 6 } }>
						<DateInput name="employee.inactive_at" label={ t("views.employees.show.profile.fields.end_date") } />
					</Grid.Col>
				</Grid>
			</FormBand>

			<FormBand title={ t("views.employees.show.profile.communication") }>
				<Grid>
					<Grid.Col span={ { xxs: 12, sm: 6 } }>
						<LanguageInput name="employee.preferred_language" label={ t("views.common.language.preferred") } />
					</Grid.Col>
					<Grid.Col span={ 12 }>
						<Textarea name="employee.communication_notes" label={ t("views.common.language.communication_notes") } minRows={ 2 } />
					</Grid.Col>
				</Grid>
			</FormBand>
		</FormBandStack>
	)
}
