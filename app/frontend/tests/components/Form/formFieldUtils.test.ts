import { describe, expect, it } from "vitest"

import {
	formFieldErrorMessage,
	nameToPath,
	serializeMoney,
	toFormDataRecord,
} from "@/components/Form/formFieldUtils"

describe("components/Form/formFieldUtils", () => {
	it("converts bracket paths with nameToPath", () => {
		expect(nameToPath("user[name]")).toBe("user.name")
		expect(nameToPath("company[phones][0][number]")).toBe("company.phones.0.number")
		expect(nameToPath("a.b.c")).toBe("a.b.c")
	})

	it("finds nested and bracketed errors with formFieldErrorMessage", () => {
		expect(formFieldErrorMessage(undefined, "a")).toBeUndefined()
		expect(formFieldErrorMessage({ "user.name": "Required" }, "user.name")).toBe("Required")
		expect(formFieldErrorMessage({ "user.name": "Required" }, "user[name]")).toBe("Required")
		expect(formFieldErrorMessage({ name: ["Bad"] }, "user.name")).toBe("Bad")
		expect(formFieldErrorMessage({ other: "x" }, "user.name")).toBeUndefined()
		expect(formFieldErrorMessage({ name: "  " }, "user.name")).toBeUndefined()
	})

	it("replaces Money leaves with numeric amounts in serializeMoney while preserving files and dates", () => {
		const sampleDate = new Date("2026-05-01T00:00:00Z")
		const sampleFile = new File(["data"], "doc.txt", { type: "text/plain" })

		const result = serializeMoney({
			rate: { amount: 25.5, cents: 2550, currency_iso: "USD" },
			nested: [
				{ stipend: { amount: 50, cents: 5000, currency_iso: "USD" } },
			],
			starts_at: sampleDate,
			attachment: sampleFile,
			active: false,
		})

		expect(result).toEqual({
			rate: 25.5,
			nested: [{ stipend: 50 }],
			starts_at: sampleDate,
			attachment: sampleFile,
			active: false,
		})
	})

	it("keeps Money objects intact in toFormDataRecord so CurrencyInput can read currency metadata", () => {
		const record = toFormDataRecord({
			rate: { amount: 18.25, cents: 1825, currency_iso: "USD" },
			enabled: true,
		})

		expect(record).toEqual({
			rate: { amount: 18.25, cents: 1825, currency_iso: "USD" },
			enabled: true,
		})
	})
})
