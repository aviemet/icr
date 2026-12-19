import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Box, Button, Grid, Group, Tooltip } from "@/components"
import { Form, Submit, useFormField } from "@/components/Form"
import { DateTimeFormatter } from "@/components/Formatters"
import { RandomizeIcon } from "@/components/Icons"
import { FullColorInput, DateInput, LanguageInput, Textarea, TextInput } from "@/components/Inputs"
import { JobTitlesDropdown } from "@/components/Inputs/Dropdowns"
import { type EmployeeShowRecord } from "@/domains/Employees/employeeShowRecord"
import {
	DefinitionItem,
	DefinitionList,
	FormBandStack,
	MatchingTagsPanel,
	PersonNameFields,
	ShowEditPanel,
} from "@/features"
import { Routes, generateRandomColor } from "@/lib"
import { useRecordCanUpdate } from "@/lib/hooks"
import { languageLabel } from "@/lib/languages"

type ProfilePanelId =
	"basic_info" |
	"employment" |
	"communication" |
	"matching_tags"


interface EmployeeProfileFormProps {
	employee: EmployeeShowRecord
	matchingTagOptions?: Schema.MatchingTagsOptions[]
}

export function EmployeeProfileForm({ employee, matchingTagOptions }: EmployeeProfileFormProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const [editingPanel, setEditingPanel] = useState<ProfilePanelId | null>(null)
	const profilePath = Routes.employee(employee.slug)
	const saveLabel = t("views.employees.show.profile.save")
	const closePanel = () => setEditingPanel(null)

	return (
		<FormBandStack>
			<ShowEditPanel
				title={ t("views.employees.show.profile.basic_info") }
				canUpdate={ canUpdate }
				editing={ editingPanel === "basic_info" }
				onEdit={ () => setEditingPanel("basic_info") }
				onCancel={ closePanel }
				view={ (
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
				) }
				edit={ (
					<Form
						action={ profilePath }
						method="put"
						onSuccess={ closePanel }
						initialData={ {
							tab: "profile",
							employee: {
								number: employee.number ?? "",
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
						<Grid>
							<PersonNameFields prefix="employee.person" includeNickName />
							<Grid.Col span={ { xxs: 12, sm: 4 } }>
								<DateInput name="employee.person.dob" label={ t("views.common.person.dob") } />
							</Grid.Col>
							<Grid.Col span={ { xxs: 12, sm: 4 } }>
								<TextInput name="employee.number" label={ t("views.employees.show.profile.fields.employee_number") } />
							</Grid.Col>
						</Grid>
						<Group justify="flex-end" mt="md">
							<Submit>{ saveLabel }</Submit>
						</Group>
					</Form>
				) }
			/>

			<ShowEditPanel
				title={ t("views.employees.show.profile.employment") }
				canUpdate={ canUpdate }
				editing={ editingPanel === "employment" }
				onEdit={ () => setEditingPanel("employment") }
				onCancel={ closePanel }
				view={ (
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
				) }
				edit={ (
					<Form
						action={ profilePath }
						method="put"
						onSuccess={ closePanel }
						initialData={ {
							tab: "profile",
							employee: {
								color: employee.color ?? "",
								active_at: employee.active_at ?? "",
								inactive_at: employee.inactive_at ?? "",
								job_title_id: employee.job_title?.id ?? "",
							},
						} }
					>
						<EmploymentFields />
						<Group justify="flex-end" mt="md">
							<Submit>{ saveLabel }</Submit>
						</Group>
					</Form>
				) }
			/>

			<ShowEditPanel
				title={ t("views.employees.show.profile.communication") }
				canUpdate={ canUpdate }
				editing={ editingPanel === "communication" }
				onEdit={ () => setEditingPanel("communication") }
				onCancel={ closePanel }
				view={ (
					<DefinitionList>
						<DefinitionItem label={ t("views.common.language.preferred") } value={ languageLabel(employee.preferred_language) } />
						<DefinitionItem label={ t("views.common.language.communication_notes") } value={ employee.communication_notes } fullWidth />
					</DefinitionList>
				) }
				edit={ (
					<Form
						action={ profilePath }
						method="put"
						onSuccess={ closePanel }
						initialData={ {
							tab: "profile",
							employee: {
								preferred_language: employee.preferred_language ?? "",
								communication_notes: employee.communication_notes ?? "",
							},
						} }
					>
						<Grid>
							<Grid.Col span={ { xxs: 12, sm: 6 } }>
								<LanguageInput name="employee.preferred_language" label={ t("views.common.language.preferred") } />
							</Grid.Col>
							<Grid.Col span={ 12 }>
								<Textarea name="employee.communication_notes" label={ t("views.common.language.communication_notes") } minRows={ 2 } />
							</Grid.Col>
						</Grid>
						<Group justify="flex-end" mt="md">
							<Submit>{ saveLabel }</Submit>
						</Group>
					</Form>
				) }
			/>

			{ "matching_tags" in employee && matchingTagOptions && (
				<MatchingTagsPanel
					title={ t("views.employees.show.profile.matching_tags") }
					emptyLabel={ t("views.employees.show.profile.no_matching_tags") }
					action={ Routes.employeeMatchingTags(employee.slug) }
					paramKey="matching_tags"
					tags={ employee.matching_tags }
					options={ matchingTagOptions }
					canUpdate={ canUpdate }
					editing={ editingPanel === "matching_tags" }
					onEdit={ () => setEditingPanel("matching_tags") }
					onCancel={ closePanel }
				/>
			) }
		</FormBandStack>
	)
}

function EmploymentFields() {
	const { t } = useTranslation()
	const [, setColor] = useFormField("employee.color")

	return (
		<Grid>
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
						<Button variant="transparent" mx={ 0 } px="xxs" onClick={ () => setColor(generateRandomColor()) }>
							<RandomizeIcon />
						</Button>
					</Tooltip>
				</FullColorInput>
			</Grid.Col>
			<Grid.Col span={ { xxs: 12, sm: 6 } }>
				<DateInput name="employee.active_at" label={ t("views.employees.show.profile.fields.hire_date") } />
			</Grid.Col>
			<Grid.Col span={ { xxs: 12, sm: 6 } }>
				<DateInput name="employee.inactive_at" label={ t("views.employees.show.profile.fields.end_date") } />
			</Grid.Col>
		</Grid>
	)
}
