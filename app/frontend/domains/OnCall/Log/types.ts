export interface OnCallLogVersion {
	id: string
	event: string
	created_at: string
	editor_name: string | null
	changed_fields: string[]
}
