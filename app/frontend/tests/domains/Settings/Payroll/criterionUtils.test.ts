import { createInstance } from "i18next"
import { describe, expect, it } from "vitest"

import {
	serviceTypeOptionsFromServiceTypes,
	describeCriteriaGroup,
	fieldKeys,
	isCriterionValue,
	isFieldKey,
	numberPair,
	operatorLocaleKey,
	stringPair,
	toNumber,
} from "@/domains/Settings/Payroll/Form/OvertimeExemptions/criterionUtils"

describe("operatorLocaleKey", () => {
	it("labels equality on a time field as 'at'", () => {
		expect(operatorLocaleKey("start_time", "equals")).toBe("at")
		expect(operatorLocaleKey("end_time", "equals")).toBe("at")
	})

	it("keeps 'equals' for other fields and passes unknown operators through", () => {
		expect(operatorLocaleKey("service_type", "equals")).toBe("equals")
		expect(operatorLocaleKey("duration", "custom_op")).toBe("custom_op")
	})
})

describe("serviceTypeOptionsFromServiceTypes", () => {
	it("uses the slug and falls back to the id, dropping entries with neither", () => {
		const options = serviceTypeOptionsFromServiceTypes([
			{ id: "1", slug: "regular", name: "Regular" },
			{ id: "2", slug: "", name: "Overnight" },
			{ id: "", slug: "", name: "Broken" },
		] as Array<Schema.ServiceType>)

		expect(options).toEqual([
			{ value: "regular", label: "Regular" },
			{ value: "2", label: "Overnight" },
		])
	})
})

describe("field and value guards", () => {
	it("recognizes only configured fields", () => {
		expect(isFieldKey("duration")).toBe(true)
		expect(isFieldKey("toString")).toBe(false)
		expect(fieldKeys()).toEqual(["service_type", "start_time", "end_time", "duration"])
	})

	it("accepts scalars and homogeneous non-empty arrays", () => {
		expect(isCriterionValue("a")).toBe(true)
		expect(isCriterionValue(3)).toBe(true)
		expect(isCriterionValue(["a", "b"])).toBe(true)
		expect(isCriterionValue([1, 2])).toBe(true)
		expect(isCriterionValue([])).toBe(false)
		expect(isCriterionValue(["a", 1])).toBe(false)
		expect(isCriterionValue(null)).toBe(false)
	})
})

describe("value coercion", () => {
	it("converts to a finite number, using zero for garbage", () => {
		expect(toNumber("4.5")).toBe(4.5)
		expect(toNumber(7)).toBe(7)
		expect(toNumber("abc")).toBe(0)
	})

	it("builds string and number pairs, padding a missing second value", () => {
		expect(stringPair(["a", "b"])).toEqual(["a", "b"])
		expect(stringPair(["a"])).toEqual(["a", ""])
		expect(stringPair("solo")).toEqual(["", ""])
		expect(numberPair([1, 2])).toEqual([1, 2])
		expect(numberPair([5])).toEqual([5, 0])
		expect(numberPair(9)).toEqual([0, 0])
	})
})

describe("describeCriteriaGroup", () => {
	const i18n = createInstance()
	i18n.init({
		lng: "en",
		interpolation: { prefix: "%{", suffix: "}" },
		resources: {
			en: {
				translation: {
					views: {
						settings: {
							payroll: {
								overtime_exemptions: {
									criteria_and: "and",
									criteria_range: "%{from} to %{to}",
									fields: {
										service_type: "Service Type",
										duration: "Duration (hours)",
										start_time: "Start Time",
									},
									operators: {
										at: "At",
										between: "Between",
										greater_than: "Greater than",
										in: "In list",
									},
								},
							},
						},
					},
				},
			},
		},
	})
	const t = i18n.t.bind(i18n)
	const serviceTypeOptions = [
		{ value: "personal-care", label: "Personal Care" },
		{ value: "respite", label: "Respite" },
	]

	it("joins conditions with 'and' and resolves service type labels", () => {
		const summary = describeCriteriaGroup(
			{
				service_type: { operator: "in", value: ["personal-care", "respite"] },
				duration: { operator: "greater_than", value: 8 },
			},
			serviceTypeOptions,
			t,
		)

		expect(summary).toBe("Service Type in list Personal Care, Respite and Duration (hours) greater than 8")
	})

	it("describes ranges and time equality", () => {
		const summary = describeCriteriaGroup(
			{
				start_time: { operator: "equals", value: "22:00" },
				duration: { operator: "between", value: [4, 8] },
			},
			serviceTypeOptions,
			t,
		)

		expect(summary).toBe("Start Time at 22:00 and Duration (hours) between 4 to 8")
	})

	it("returns an empty string for an empty group", () => {
		expect(describeCriteriaGroup({}, serviceTypeOptions, t)).toBe("")
	})
})
