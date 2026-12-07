import { useCallback, useMemo, useState } from "react"

import { resolveScheduleScope } from "./resolveScheduleScope"

export function useHouseholdScheduleScope(memberships: Schema.HouseholdsClientsPersisted[]) {
	const [selectedSlug, setSelectedSlug] = useState<string | null>(
		() => new URLSearchParams(window.location.search).get("client"),
	)

	const scope = useMemo(() => resolveScheduleScope(selectedSlug, memberships), [memberships, selectedSlug])

	const selectScope = useCallback((slug: string | null) => {
		setSelectedSlug(slug)

		const params = new URLSearchParams(window.location.search)
		if(slug) {
			params.set("client", slug)
		} else {
			params.delete("client")
		}
		const query = params.toString()
		window.history.replaceState({}, "", query ? `${window.location.pathname}?${query}` : window.location.pathname)
	}, [])

	return { scope, selectScope }
}
