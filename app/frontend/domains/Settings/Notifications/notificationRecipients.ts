export type RecipientFormValues = Pick<Schema.NotificationRuleRecipient, "relationship" | "job_title_id" | "channels">

export interface RecipientTargetOption {
	value: string
	label: string
}

const RELATIONSHIP_PREFIX = "relationship:"
const JOB_TITLE_PREFIX = "job_title:"

export const NEW_RECIPIENT_CHANNELS = ["bell"]

export function recipientTarget(recipient: RecipientFormValues): string {
	return recipient.relationship
		? `${RELATIONSHIP_PREFIX}${recipient.relationship}`
		: `${JOB_TITLE_PREFIX}${recipient.job_title_id ?? ""}`
}

export function recipientFromTarget(target: string): RecipientFormValues {
	return target.startsWith(RELATIONSHIP_PREFIX)
		? { relationship: target.slice(RELATIONSHIP_PREFIX.length), channels: NEW_RECIPIENT_CHANNELS }
		: { job_title_id: target.slice(JOB_TITLE_PREFIX.length), channels: NEW_RECIPIENT_CHANNELS }
}

export function relationshipTarget(relationship: string): string {
	return `${RELATIONSHIP_PREFIX}${relationship}`
}

export function jobTitleTarget(jobTitleId: string): string {
	return `${JOB_TITLE_PREFIX}${jobTitleId}`
}

function isRecipientFormValues(value: unknown): value is RecipientFormValues {
	return typeof value === "object" && value !== null && "channels" in value && Array.isArray(value.channels)
}

export function recipientsFromField(value: unknown): RecipientFormValues[] {
	return Array.isArray(value) ? value.filter(isRecipientFormValues) : []
}
