import React from "react"
import { useTranslation } from "react-i18next"

import { Button, Grid, Group, Tooltip } from "@/components"
import { useFormField, Submit } from "@/components/Form"
import { RandomizeIcon } from "@/components/Icons"
import { ColorPickerInput, CurrencyInput, DateInput, FileInput, RadioGroup, RichText, Select, TextInput } from "@/components/Inputs"
import { type DateInputValue } from "@/components/Inputs"
import { JobTitlesDropdown } from "@/components/Inputs/Dropdowns"
import { FormBand, FormBandStack } from "@/features"
import { generateRandomColor } from "@/lib"

export interface EmployeeInputProps {
	employee: Schema.EmployeesFormData
	jobTitles?: Schema.EmployeeJobTitlesOptions[]
}

function toDateInputValue(v: unknown): DateInputValue {
	if(v === undefined || v === null) return undefined
	if(typeof v === "string" || v instanceof Date) return v
	if(Array.isArray(v)) return v
	return undefined
}

export function Inputs({ employee }: EmployeeInputProps) {
	const { t } = useTranslation()
	const [status] = useFormField("employee.status")
	const [color, setColor] = useFormField("employee.color")
	const [activeAt, setActiveAt] = useFormField("employee.active_at")

	const statusOptions = [
		{ value: "applicant", label: t("views.employees.form.status_options.applicant") },
		{ value: "employed", label: t("views.employees.form.status_options.employed") },
	]

	const compensationFrequencyOptions = [
		{ value: "hourly", label: t("views.employees.periods.hourly") },
		{ value: "salary", label: t("views.employees.periods.salary") },
	]

	const handleRandomizeColor = () => {
		setColor(generateRandomColor())
	}

	return (
		<FormBandStack>
			<FormBand title={ t("views.employees.form.status") }>
				<Grid gap="lg">
					<Grid.Col span={ { xxs: 12, sm: 6 } }>
						<Select
							name="employee.status"
							label={ t("views.employees.form.employment_status") }
							options={ statusOptions }
						/>
					</Grid.Col>
				</Grid>
			</FormBand>

			<FormBand title={ t("views.employees.form.personal_information") }>
				<Grid gap="lg">
					<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
						<TextInput name="employee.person.first_name" label={ t("views.common.person.first_name") } />
					</Grid.Col>
					<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
						<TextInput name="employee.person.middle_name" label={ t("views.common.person.middle_name") } />
					</Grid.Col>
					<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
						<TextInput name="employee.person.last_name" label={ t("views.common.person.last_name") } />
					</Grid.Col>
					{ !employee.id && (
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<TextInput
								name="login.login_email"
								type="email"
								label={ t("views.common.person.login_email") }
								required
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
									value={ toDateInputValue(activeAt) }
									onChange={ (value) => setActiveAt(value) }
								/>
							</Grid.Col>
						</>
					) }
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
								<Button variant="transparent" mx={ 0 } px="xxs" onClick={ handleRandomizeColor }>
									<RandomizeIcon />
								</Button>
							</Tooltip>
						</ColorPickerInput>
					</Grid.Col>
					{ status === "applicant" && (
						<>
							<Grid.Col span={ { xxs: 12, sm: 6 } }>
								<CurrencyInput name="employee.desired_compensation" label={ t("views.employees.show.hiring.desired_compensation") } decimalScale={ 2 } />
							</Grid.Col>
							<Grid.Col span={ { xxs: 12, sm: 6 } }>
								<RadioGroup
									name="employee.desired_compensation_period"
									label={ t("views.employees.form.frequency") }
									options={ compensationFrequencyOptions }
								/>
							</Grid.Col>
						</>
					) }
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
