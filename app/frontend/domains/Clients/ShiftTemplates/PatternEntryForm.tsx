import dayjs from "dayjs"
import { useTranslation } from "react-i18next"

import { Box, Button, Grid, Group } from "@/components"
import { Form, Submit } from "@/components/Form"
import { SplitDateTimeInput } from "@/components/Inputs"
import { ServiceTypesDropdown } from "@/components/Inputs/Dropdowns"
import { ShiftAssigneeSelect } from "@/domains/Clients/schedule/EventForm/ShiftAssigneeSelect"
import { nearestHalfHour } from "@/lib/dates"

import { type PatternEntryDraft } from "./entryEventMapping"
import { combineDateAndTime, dayOfWeekFromDate, patternDayDate } from "./patternAnchor"

const DEFAULT_SERVICE_TYPE_SLUG = "regular"

type PatternEntryFormData = {
	calendar_event: {
		starts_at: string
		ends_at: string
		shift: {
			employee_id: string
			support_contact_id: string
			service_type_id: string
		}
	}
}

type PatternEntryFormProps = {
	client: Schema.ClientsPersisted & Partial<Pick<Schema.ClientsShow, "clients_attendants" | "current_manager" | "support_contacts">>
	directors?: Schema.EmployeesPersisted[]
	initial?: Partial<PatternEntryDraft> & { day_of_week: number, starts_at?: string, ends_at?: string }
	onSave: (entry: PatternEntryDraft) => void
	onCancel?: () => void
	onDelete?: () => void
}

export function PatternEntryForm({
	client,
	directors = [],
	initial,
	onSave,
	onCancel,
	onDelete,
}: PatternEntryFormProps) {
	const { t } = useTranslation()
	const day = patternDayDate(initial?.day_of_week ?? 0)
	const start = initial?.starts_at
		? combineDateAndTime(day, initial.starts_at)
		: nearestHalfHour(day)
	const end = initial?.ends_at
		? combineDateAndTime(day, initial.ends_at)
		: dayjs(start).add(8, "hour").toDate()

	return (
		<Form<PatternEntryFormData>
			initialData={ {
				calendar_event: {
					starts_at: dayjs(start).toISOString(),
					ends_at: dayjs(end).toISOString(),
					shift: {
						employee_id: initial?.employee_id ?? "",
						support_contact_id: "",
						service_type_id: initial?.service_type_id || DEFAULT_SERVICE_TYPE_SLUG,
					},
				},
			} }
			submitWith={ async (data) => {
				const employeeId = data.calendar_event.shift.employee_id
				if(!employeeId) {
					const message = t("views.shift_templates.form.employee_required")
					throw Object.assign(new Error(message), { errors: { base: message } })
				}
				const startsAt = dayjs(data.calendar_event.starts_at)
				onSave({
					id: initial?.id,
					day_of_week: initial?.day_of_week ?? dayOfWeekFromDate(startsAt.toDate()),
					starts_at: startsAt.format("HH:mm:ss"),
					ends_at: dayjs(data.calendar_event.ends_at).format("HH:mm:ss"),
					employee_id: employeeId,
					service_type_id: data.calendar_event.shift.service_type_id || DEFAULT_SERVICE_TYPE_SLUG,
				})
			} }
		>
			<Grid>
				<Grid.Col>
					<ShiftAssigneeSelect
						client={ client }
						directors={ directors }
						currentEmployee={ null }
						includeNaturalSupport={ false }
					/>
				</Grid.Col>
				<Grid.Col>
					<ServiceTypesDropdown
						label={ t("views.clients.schedule.event_form.shift_type") }
						name="calendar_event.shift.service_type_id"
						valueKey="slug"
						defaultValue={ DEFAULT_SERVICE_TYPE_SLUG }
						comboboxProps={ { withinPortal: false } }
						clearable={ false }
					/>
				</Grid.Col>

				<SplitDateTimeInput name="calendar_event.starts_at">
					<Grid.Col span={ 12 }>
						<SplitDateTimeInput.Time label={ t("views.common.dates.start_time") } />
					</Grid.Col>
				</SplitDateTimeInput>

				<SplitDateTimeInput name="calendar_event.ends_at">
					<Grid.Col span={ 12 }>
						<SplitDateTimeInput.Time label={ t("views.common.dates.end_time") } />
					</Grid.Col>
				</SplitDateTimeInput>

				<Grid.Col>
					<Group style={ { width: "100%" } }>
						<Box style={ { flex: 1, minWidth: 0 } }>
							<Submit>{ t("views.shift_templates.form.update") }</Submit>
						</Box>
						{ onCancel && (
							<Button variant="default" onClick={ onCancel } type="button">
								{ t("views.common.actions.cancel") }
							</Button>
						) }
						{ onDelete && (
							<Button color="red" variant="light" onClick={ onDelete } type="button">
								{ t("views.common.actions.delete") }
							</Button>
						) }
					</Group>
				</Grid.Col>
			</Grid>
		</Form>
	)
}
