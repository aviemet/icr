import React from "react"
import { useTranslation } from "react-i18next"

import { Button, Grid, Group, Stack, Text, Tooltip } from "@/components"
import { useFormField, Submit } from "@/components/Form"
import { RandomizeIcon } from "@/components/Icons"
import { FullColorInput, DateInput, FileInput, RichText, Select, TextInput } from "@/components/Inputs"
import { JobTitlesDropdown } from "@/components/Inputs/Dropdowns"
import { FormBand, FormBandStack, PersonNameFields } from "@/features"
import { generateRandomColor } from "@/lib"

export interface EmployeeInputProps {
	employee: Schema.EmployeesFormData
	jobTitles?: Schema.EmployeeJobTitlesOptions[]
}

export function Inputs({ employee }: EmployeeInputProps) {
	const { t } = useTranslation()
	const [status] = useFormField("employee.status")
	const [, setColor] = useFormField("employee.color")

	const statusOptions = [
		{ value: "applicant", label: t("views.employees.form.status_options.applicant") },
		{ value: "employed", label: t("views.employees.form.status_options.employed") },
	]
	const statusOptionDescriptions: Record<string, string> = {
		applicant: t("views.employees.form.status_option_descriptions.applicant"),
		employed: t("views.employees.form.status_option_descriptions.employed"),
	}

	const handleRandomizeColor = () => {
		setColor(generateRandomColor())
	}

	return (
		<FormBandStack>
			<FormBand title={ t("views.employees.form.status") }>
				<Grid gap="lg" align="center">
					<Grid.Col span={ { xxs: 12, sm: 6 } }>
						<Select
							name="employee.status"
							label={ t("views.employees.form.employment_status") }
							options={ statusOptions }
							renderOption={ ({ option }) => {
								const description = statusOptionDescriptions[option.value]

								return (
									<Stack gap={ 0 }>
										<span>{ option.label }</span>
										{ description && (
											<Text size="xs" c="dimmed">{ description }</Text>
										) }
									</Stack>
								)
							} }
						/>
					</Grid.Col>
				</Grid>
			</FormBand>

			<FormBand title={ t("views.employees.form.personal_information") }>
				<Grid gap="lg">
					<PersonNameFields prefix="employee.person" span={ { xs: 12, sm: 6, md: 4 } } />
					{ !employee.id && status === "employed" && (
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<TextInput
								name="login.login_email"
								type="email"
								label={ t("views.common.person.login_email") }
							/>
						</Grid.Col>
					) }
				</Grid>
			</FormBand>

			<FormBand title={ t("views.employees.form.employment_details") }>
				<Grid gap="lg">
					{ status === "employed" && (
						<>
							<Grid.Col span={ { xs: 12, sm: 6 } }>
								<TextInput name="employee.number" label={ t("views.employees.show.hiring.fields.employee_number") } />
							</Grid.Col>
							<Grid.Col span={ { xxs: 12, sm: 6 } }>
								<DateInput
									name="employee.active_at"
									label={ t("views.common.dates.start_date") }
								/>
							</Grid.Col>
						</>
					) }
					<Grid.Col span={ { xxs: 12, sm: 6 } }>
						<JobTitlesDropdown name="employee.job_title_id" />
					</Grid.Col>
					<Grid.Col span={ { xxs: 12, sm: 6 } }>
						<FullColorInput
							name="employee.color"
							restrictLightness={ false }
							label={ t("views.employees.show.profile.fields.calendar_color") }
						>
							<Tooltip label={ t("views.common.actions.random") } position="right-end">
								<Button variant="transparent" mx={ 0 } px="xxs" onClick={ handleRandomizeColor }>
									<RandomizeIcon />
								</Button>
							</Tooltip>
						</FullColorInput>
					</Grid.Col>
				</Grid>
			</FormBand>

			{ status === "applicant" && (
				<FormBand title={ t("views.employees.form.application") }>
					<Grid gap="lg">
						<Grid.Col span={ 12 }>
							<Grid>
								<Grid.Col span={ { xxs: 12, sm: 6 } }>
									<TextInput name="employee.application_source" label={ t("views.employees.show.hiring.source") } />
								</Grid.Col>
							</Grid>
						</Grid.Col>
						<Grid.Col span={ 12 }>
							<Grid>
								<Grid.Col span={ { xxs: 12, sm: 6 } }>
									<FileInput name="employee.resume" label={ t("views.employees.show.hiring.resume") } accept=".pdf,.doc,.docx" />
								</Grid.Col>
							</Grid>
						</Grid.Col>
						<Grid.Col span={ 12 }>
							<Grid>
								<Grid.Col span={ { xxs: 12, sm: 6 } }>
									<FileInput name="employee.cover_letter" label={ t("views.employees.show.hiring.cover_letter") } accept=".pdf,.doc,.docx" />
								</Grid.Col>
							</Grid>
						</Grid.Col>
						<Grid.Col span={ { xxs: 12 } }>
							<RichText name="employee.hiring_notes" label={ t("views.employees.show.hiring.notes") } />
						</Grid.Col>
					</Grid>
				</FormBand>
			) }

			<Group justify="flex-end">
				<Submit size="md">
					{ employee.id
						? t("views.employees.form.update")
						: t("views.employees.form.create") }
				</Submit>
			</Group>
		</FormBandStack>
	)
}
