import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { renderHook, waitFor } from "@testing-library/react"
import { http, HttpResponse } from "msw"
import { type ReactNode } from "react"
import { describe, expect, it } from "vitest"

import { Routes } from "@/lib"
import { useGetCategoriesAsOptions } from "@/queries/categories"
import { server } from "@/tests/helpers/mockServer"

function wrapper({ children }: { children: ReactNode }) {
	return <QueryClientProvider client={ new QueryClient() }>{ children }</QueryClientProvider>
}

describe("useGetCategoriesAsOptions", () => {
	it("asks the server to keep a record's own category selectable", async () => {
		const requestedIncludes: Array<string | null> = []
		server.use(
			http.get(Routes.apiCategoryOptions("Calendar::Event"), ({ request }) => {
				requestedIncludes.push(new URL(request.url).searchParams.get("include"))
				return HttpResponse.json([])
			}),
		)

		const { result } = renderHook(
			() => useGetCategoriesAsOptions({ categoryType: "Calendar::Event", includeSlug: "training" }),
			{ wrapper },
		)

		await waitFor(() => expect(result.current.isSuccess).toBe(true))
		expect(requestedIncludes).toEqual(["training"])
	})
})
