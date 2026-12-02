/// <reference types="node" />
import { readFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

import { describe, expect, it } from "vitest"

import { Routes } from "@/lib"

describe("PersonTable navigation", () => {
	const source = readFileSync(
		resolve(dirname(fileURLToPath(import.meta.url)), "../../../../domains/Settings/People/Table.tsx"),
		"utf8",
	)

	it("targets the settings person edit route", () => {
		expect(Routes.editSettingsPerson("ada-lovelace")).toBe("/settings/people/ada-lovelace/edit")
		expect(source).toContain("Routes.editSettingsPerson(person.slug)")
		expect(source).toContain("EditButton href={ Routes.editSettingsPerson(person.slug) }")
	})

	it("routes name and email links to settings person show for every agency role", () => {
		expect(Routes.settingsPerson("ada-lovelace")).toBe("/settings/people/ada-lovelace")
		expect(source).toContain("Routes.settingsPerson(person.slug)")
		expect(source).not.toContain("Routes.client(")
		expect(source).not.toContain("Routes.employee(")
		expect(source).not.toContain("personLink")
	})
})
