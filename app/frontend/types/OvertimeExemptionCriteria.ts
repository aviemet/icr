export type OvertimeExemptionCriterionValue = string | number | string[] | number[]

export interface OvertimeExemptionCriterionCondition {
	operator: string
	value: OvertimeExemptionCriterionValue
}

export type OvertimeExemptionCriterionField = "service_type" | "start_time" | "end_time" | "duration"

export type OvertimeExemptionCriterionGroup = Partial<
	Record<OvertimeExemptionCriterionField, OvertimeExemptionCriterionCondition>
>

export type OvertimeExemptionCriteria = OvertimeExemptionCriterionGroup[]

export type { OvertimeExemptionCriteria as default }
