import { describe, it, expect } from "vitest"

import {
	coerceArray,
	exclude,
	flattenToPaths,
	hasUniqueValues,
	matchesAtPosition,
	renameObjectWithAttributes,
	withDefaults,
} from "@/lib/collections"
import { NestedObject } from "@/lib/Collections/NestedObject"
import { NestedURLSearchParams } from "@/lib/Collections/NestedURLSearchParams"

describe("coerceArray", () => {
	it("returns empty array for null and undefined", () => {
		expect(coerceArray(null)).toEqual([])
		expect(coerceArray(undefined)).toEqual([])
	})

	it("returns array unchanged when given array", () => {
		expect(coerceArray([1, 2, 3])).toEqual([1, 2, 3])
	})

	it("wraps non-array in array", () => {
		expect(coerceArray(1)).toEqual([1])
		expect(coerceArray("a")).toEqual(["a"])
	})
})

describe("exclude", () => {
	it("omits single key from object", () => {
		const obj = { a: 1, b: 2, c: 3 }
		expect(exclude(obj, "b")).toEqual({ a: 1, c: 3 })
	})

	it("omits multiple keys when given array", () => {
		const obj = { a: 1, b: 2, c: 3 }
		expect(exclude(obj, ["a", "c"])).toEqual({ b: 2 })
	})

	it("does not mutate original object", () => {
		const obj = { a: 1, b: 2 }
		exclude(obj, "b")
		expect(obj).toEqual({ a: 1, b: 2 })
	})

	it("omits a nested path", () => {
		const obj = { user: { name: "Ada", role: "admin" } }
		expect(exclude(obj, "user.name")).toEqual({ user: { role: "admin" } })
		expect(obj).toEqual({ user: { name: "Ada", role: "admin" } })
	})

	it("keeps retained values by reference", () => {
		const element = { type: "svg", props: { size: 16 } }
		const result = exclude({ leftSection: element, style: {} }, "style")
		expect(result?.leftSection).toBe(element)
	})
})

describe("NestedObject", () => {
	it("gets, sets, and unsets dotted paths", () => {
		const nested = new NestedObject()
		expect(nested.isEmpty()).toBe(true)

		nested.set("user.name", "Ada")
		expect(nested.get("user.name")).toBe("Ada")
		expect(nested.isEmpty()).toBe(false)

		nested.unset("user.name")
		expect(nested.get("user.name")).toBeUndefined()
	})
})

describe("NestedURLSearchParams", () => {
	it("gets, sets, and unsets dotted paths", () => {
		const params = new NestedURLSearchParams()
		expect(params.isEmpty()).toBe(true)

		params.set("filter.status", "open")
		expect(params.get("filter.status")).toBe("open")
		expect(params.isEmpty()).toBe(false)

		params.unset("filter.status")
		expect(params.get("filter.status")).toBeUndefined()
	})
})

describe("withDefaults", () => {
	it("merges obj over defaults", () => {
		const defaults = { a: 1, b: 2 }
		const obj = { b: 3 }
		expect(withDefaults(obj, defaults)).toEqual({ a: 1, b: 3 })
	})
})

describe("matchesAtPosition", () => {
	it("returns true when all position/value pairs match", () => {
		expect(matchesAtPosition(["a", "b", "c"], [0, "a"], [2, "c"])).toBe(true)
	})

	it("returns false when index out of range", () => {
		expect(matchesAtPosition(["a"], [1, "x"])).toBe(false)
	})

	it("returns false when value at position does not match", () => {
		expect(matchesAtPosition(["a", "b"], [1, "x"])).toBe(false)
	})

	it("returns false when given no args", () => {
		expect(matchesAtPosition(["a"])).toBe(false)
	})
})

describe("hasUniqueValues", () => {
	it("returns true when all values at key are unique", () => {
		expect(hasUniqueValues([{ id: 1 }, { id: 2 }], "id")).toBe(true)
	})

	it("returns false when duplicate value at key exists", () => {
		expect(hasUniqueValues([{ id: 1 }, { id: 1 }], "id")).toBe(false)
	})

	it("returns true for empty array", () => {
		expect(hasUniqueValues([], "id")).toBe(true)
	})
})

describe("flattenToPaths", () => {
	it("keeps primitive arrays as a single field value", () => {
		expect(flattenToPaths({
			training: { client_ids: ["client-1", "client-2"] },
		})).toEqual([
			["training.client_ids", ["client-1", "client-2"]],
		])
	})

	it("keeps empty arrays as a single field value", () => {
		expect(flattenToPaths({
			training: { client_ids: [] },
		})).toEqual([
			["training.client_ids", []],
		])
	})

	it("indexes into arrays of objects for nested fields", () => {
		expect(flattenToPaths({
			phones: [
				{ number: "555-0100" },
				{ number: "555-0199" },
			],
		})).toEqual([
			["phones.0.number", "555-0100"],
			["phones.1.number", "555-0199"],
		])
	})

	it("keeps Money values as a single field value", () => {
		expect(flattenToPaths({
			offer: {
				rate: { amount: 22.5, cents: 2250, currency_iso: "USD" },
			},
		})).toEqual([
			["offer.rate", { amount: 22.5, cents: 2250, currency_iso: "USD" }],
		])
	})
})

describe("renameObjectWithAttributes", () => {
	it("returns non-object unchanged", () => {
		expect(renameObjectWithAttributes(null)).toBe(null)
		expect(renameObjectWithAttributes("str")).toBe("str")
	})

	it("appends _attributes to keys whose values are nested objects", () => {
		const data = { foo: { bar: {} } }
		const result = renameObjectWithAttributes(data)
		expect(result).toEqual({ foo: { bar_attributes: {} } })
	})

	it("appends suffix to arrays of nested records", () => {
		const data = { foo: { phones: [{ number: "555" }] } }
		expect(renameObjectWithAttributes(data, "_suffix")).toEqual({
			foo: { phones_suffix: [{ number: "555" }] },
		})
	})

	it("leaves scalar id arrays unchanged", () => {
		const data = { training: { client_ids: ["client-1", "client-2"], name: "Orientation" } }
		expect(renameObjectWithAttributes(data)).toEqual({
			training: { client_ids: ["client-1", "client-2"], name: "Orientation" },
		})
	})

	it("leaves empty scalar arrays unchanged", () => {
		const data = { foo: { client_ids: [] } }
		expect(renameObjectWithAttributes(data)).toEqual({ foo: { client_ids: [] } })
	})

	it("does not double-append _attributes when keys already end with the suffix", () => {
		const data = {
			company: {
				contact_attributes: {
					id: "contact-1",
					phones_attributes: [{ number: "5105550199" }],
				},
			},
		}
		expect(renameObjectWithAttributes(data)).toEqual({
			company: {
				contact_attributes: {
					id: "contact-1",
					phones_attributes: [{ number: "5105550199" }],
				},
			},
		})
	})

	it("preserves File instances by reference", () => {
		const file = new File(["bytes"], "avatar.png", { type: "image/png" })
		const result = renameObjectWithAttributes({ employee: { avatar: file } })
		expect(result.employee.avatar).toBe(file)
	})
})
