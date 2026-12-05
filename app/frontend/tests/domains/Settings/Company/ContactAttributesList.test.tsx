import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { type ReactNode } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { ContactAttributesList } from "@/domains/Settings/Company/ContactAttributesList/ContactAttributesList"

const formData = vi.hoisted(() => ({
	company: {
		phones: [
			{ id: "phone-1", name: "Primary" },
			{ id: "phone-2", name: "Backup" },
		],
	},
}))

function setPath(path: string, value: unknown) {
	const parts = path.split(".")
	let current: Record<string, unknown> = formData as unknown as Record<string, unknown>

	parts.forEach((part, index) => {
		if(index === parts.length - 1) {
			current[part] = value
			return
		}

		const next = current[part]
		if(next && typeof next === "object") {
			current = next as Record<string, unknown>
			return
		}

		current[part] = {}
		current = current[part] as Record<string, unknown>
	})
}

vi.mock("@/components/Form", async importOriginal => ({
	...(await importOriginal<typeof import("@/components/Form")>()),
	useFormFieldContext: () => ({
		getFormData: () => formData,
		setValue: (path: string, value: unknown) => setPath(path, value),
		clearPathsStartingWith: () => {},
	}),
}))

vi.mock("@/components", () => ({
	Button: ({ children, onClick, ...props }: { children: ReactNode, onClick?: () => void }) => (
		<button type="button" onClick={ onClick } { ...props }>{ children }</button>
	),
	Modal: ({ children, trigger }: { children: ReactNode, trigger: ReactNode }) => (
		<div>
			{ trigger }
			{ children }
		</div>
	),
}))

vi.mock("@/features", () => ({
	CollectionPanel: ({ children }: { children: ReactNode }) => <div>{ children }</div>,
}))

describe("ContactAttributesList", () => {
	beforeEach(() => {
		formData.company.phones = [
			{ id: "phone-1", name: "Primary" },
			{ id: "phone-2", name: "Backup" },
		]
	})

	it("keeps the remaining persisted id aligned after removing an earlier row", async () => {
		render(
			<ContactAttributesList
				basePath="company.phones"
				title="Phones"
				addLabel="Add Phone"
				emptyLabel="None"
				initialItems={ formData.company.phones }
				emptyData={ {} }
				draftFields={ () => <div>Draft</div> }
			>
				{ (index, namePrefix) => (
					<div>
						<label htmlFor={ `${namePrefix}.name` }>Phone { index + 1 }</label>
						<input id={ `${namePrefix}.name` } name={ `${namePrefix}.name` } defaultValue={ String(formData.company.phones[index]?.name ?? "") } />
					</div>
				) }
			</ContactAttributesList>,
		)

		await userEvent.click(screen.getByRole("button", { name: "Remove Phones item 1" }))

		const hiddenInputs = document.querySelectorAll('input[type="hidden"][name$=".id"]')
		expect(hiddenInputs).toHaveLength(1)
		expect(hiddenInputs[0]).toHaveValue("phone-2")
	})
})
