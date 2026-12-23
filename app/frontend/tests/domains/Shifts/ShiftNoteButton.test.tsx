import { MantineProvider } from "@mantine/core"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { ShiftNoteButton } from "@/domains/Shifts/ShiftNoteButton"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
	}),
}))

vi.mock("@/components", () => ({
	Link: ({ href, children }: { href: string, children: React.ReactNode }) => <a href={ href }>{ children }</a>,
	Button: ({ children, onClick }: { children: React.ReactNode, onClick?: () => void }) => (
		<button type="button" onClick={ onClick }>{ children }</button>
	),
}))

function renderButton(props: React.ComponentProps<typeof ShiftNoteButton>) {
	return render(
		<MantineProvider theme={ theme }>
			<ShiftNoteButton { ...props } />
		</MantineProvider>,
	)
}

describe("ShiftNoteButton", () => {
	beforeEach(() => {
		Object.defineProperty(window, "matchMedia", {
			writable: true,
			value: () => ({
				matches: false,
				media: "",
				onchange: null,
				addListener: () => {},
				removeListener: () => {},
				addEventListener: () => {},
				removeEventListener: () => {},
				dispatchEvent: () => false,
			}),
		})
	})

	afterEach(() => cleanup())

	it("renders nothing when notes are not allowed and no note exists", () => {
		renderButton({ shiftId: "shift-1", noteStatus: "missing", notesAllowed: false })

		expect(screen.queryByRole("link")).toBeNull()
	})

	it("offers Add Note for a writable shift without a note", () => {
		renderButton({ shiftId: "shift-1", noteStatus: "missing", notesAllowed: true })

		expect(screen.getByRole("link", { name: "views.shifts.note.add_note" }))
			.toHaveAttribute("href", "/shifts/shift-1")
	})

	it("offers Edit Note for the author's draft", () => {
		renderButton({ shiftId: "shift-1", noteStatus: "draft", notesAllowed: true })

		expect(screen.getByRole("link", { name: "views.shifts.note.edit_note" })).toBeInTheDocument()
	})

	it("offers only View Note to readers, and hides missing notes from them", () => {
		const { rerender } = renderButton({ shiftId: "shift-1", noteStatus: "draft", notesAllowed: true, canWrite: false })

		expect(screen.getByRole("link", { name: "views.shifts.note.view_note" })).toBeInTheDocument()

		rerender(
			<MantineProvider theme={ theme }>
				<ShiftNoteButton shiftId="shift-1" noteStatus="missing" notesAllowed canWrite={ false } />
			</MantineProvider>,
		)

		expect(screen.queryByRole("link")).toBeNull()
	})

	it("flags a missing required note to readers who cannot write it", () => {
		renderButton({ shiftId: "shift-1", noteStatus: "missing", notesAllowed: true, canWrite: false, requiredMissing: true })

		expect(screen.getByRole("link", { name: "views.shifts.note.required_missing" }))
			.toHaveAttribute("href", "/shifts/shift-1")
	})

	it("marks a late submission beside the note control", () => {
		const { rerender } = renderButton({ shiftId: "shift-1", noteStatus: "submitted", notesAllowed: true, canWrite: false })

		expect(screen.queryByText("views.shifts.note.late")).toBeNull()

		rerender(
			<MantineProvider theme={ theme }>
				<ShiftNoteButton shiftId="shift-1" noteStatus="submitted" notesAllowed canWrite={ false } submittedLate />
			</MantineProvider>,
		)

		expect(screen.getByText("views.shifts.note.late")).toBeInTheDocument()
	})

	it("keeps an existing note viewable after its type stops allowing notes", () => {
		renderButton({ shiftId: "shift-1", noteStatus: "submitted", notesAllowed: false })

		expect(screen.getByRole("link", { name: "views.shifts.note.view_note" })).toBeInTheDocument()
	})

	it("calls onPress instead of linking in popover mode", () => {
		const onPress = vi.fn()
		renderButton({ shiftId: "shift-1", noteStatus: "missing", notesAllowed: true, onPress })

		fireEvent.click(screen.getByRole("button", { name: "views.shifts.note.add_note" }))

		expect(onPress).toHaveBeenCalledTimes(1)
		expect(screen.queryByRole("link")).toBeNull()
	})
})
