export const AMOUNT_UNIT_OPTIONS = [
	{ value: "mg", label: "mg" },
	{ value: "ml", label: "ml" },
	{ value: "tablet", label: "Tablet" },
	{ value: "capsule", label: "Capsule" },
	{ value: "unit", label: "Unit" },
	{ value: "other", label: "Other" },
]

export const FREQ_PERIOD_OPTIONS = [
	{ value: "hour", label: "Hour" },
	{ value: "day", label: "Day" },
	{ value: "week", label: "Week" },
	{ value: "month", label: "Month" },
	{ value: "as_needed", label: "As Needed" },
]

export const CONTROLLED_SCHEDULE_OPTIONS = [
	{ value: "ii" },
	{ value: "iii" },
	{ value: "iv" },
	{ value: "v" },
]

export const ADMIN_METHOD_OPTIONS = [
	{ value: "oral", label: "Oral" },
	{ value: "sublingual", label: "Sublingual" },
	{ value: "injection", label: "Injection" },
	{ value: "topical", label: "Topical" },
	{ value: "inhaled", label: "Inhaled" },
	{ value: "rectal", label: "Rectal" },
	{ value: "other", label: "Other" },
]

type ScheduleDefaults = Pick<Schema.Setting, "mar_window_before_minutes" | "mar_window_after_minutes">

export const currentSchedule = (prescription: Schema.PrescriptionsPersisted) => {
	return prescription.mar_schedules.find(schedule => !schedule.ends_on) ??
		prescription.mar_schedules[prescription.mar_schedules.length - 1]
}

export const scheduleFormData = (
	schedule: Schema.MarSchedulesPersisted | undefined,
	settings: ScheduleDefaults,
) => ({
	times_of_day: schedule?.times_of_day ?? [],
	days_of_week: (schedule?.days_of_week ?? []).map(String),
	window_before_minutes: schedule?.window_before_minutes ?? settings.mar_window_before_minutes,
	window_after_minutes: schedule?.window_after_minutes ?? settings.mar_window_after_minutes,
})

export const prescriptionFormData = (
	settings: ScheduleDefaults,
	defaults: { doctorId: string, prescription?: Schema.PrescriptionsPersisted, startsAt?: string },
) => {
	const source = defaults.prescription

	return {
		prescription: {
			doctor_id: source?.doctor_id ?? defaults.doctorId,
			starts_at: defaults.startsAt ?? "",
			ends_at: "",
			administration_mode: source?.administration_mode ?? "assisted_self",
			controlled_schedule: source?.controlled_schedule ?? "",
			track_inventory: source?.track_inventory ?? false,
			units_per_dose: source ? Number(source.units_per_dose) : 1,
			prn_indication: source?.prn_indication ?? "",
			prn_min_interval_minutes: source?.prn_min_interval_minutes ?? "",
			prn_max_doses_per_day: source?.prn_max_doses_per_day ?? "",
			prn_follow_up_minutes: source?.prn_follow_up_minutes ?? "",
			pharmacy_id: source?.pharmacy_id ?? "",
			rx_number: source?.rx_number ?? "",
			instructions: source?.instructions ?? "",
			medication: {
				name: source?.medication?.name ?? "",
				generic_name: source?.medication?.generic_name ?? "",
				notes: source?.medication?.notes ?? "",
			},
			dosage: {
				amount: source?.dosage?.amount ?? "",
				amount_unit: source?.dosage?.amount_unit ?? "mg",
				freq_amount: source?.dosage?.freq_amount ?? 1,
				freq_period: source?.dosage?.freq_period ?? "day",
				administration_method: source?.dosage?.administration_method ?? "oral",
				notes: source?.dosage?.notes ?? "",
			},
			schedule: scheduleFormData(source ? currentSchedule(source) : undefined, settings),
		},
	}
}
