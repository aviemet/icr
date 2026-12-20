export interface MarBoardPrescription {
	id: string
	medication_name: string | null
	generic_name: string | null
	dose_label: string
	route: string | null
	administration_mode: Schema.Prescription["administration_mode"]
	controlled: boolean
	prn: boolean
}

export interface MarBoardRow {
	key: string
	prescription_id: string
	clock: string
	cells: Record<string, string>
}

export interface MarBoardPayload {
	month: string
	days: string[]
	prescriptions: MarBoardPrescription[]
	rows: MarBoardRow[]
	doses: Schema.MarDosesBoard[]
	prn_administrations: Schema.MarAdministrationsPersisted[]
}

export const shiftMonth = (month: string, delta: number) => {
	const [yearText, monthText] = month.split("-")
	const index = Number(yearText) * 12 + (Number(monthText) - 1) + delta
	const year = Math.floor(index / 12)
	const monthNumber = (index % 12) + 1
	return `${year}-${String(monthNumber).padStart(2, "0")}`
}

export const monthLabel = (month: string) => {
	const [yearText, monthText] = month.split("-")
	return new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric", timeZone: "UTC" })
		.format(new Date(Date.UTC(Number(yearText), Number(monthText) - 1, 1)))
}
