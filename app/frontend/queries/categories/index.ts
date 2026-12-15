import { useQuery } from "@tanstack/react-query"
import axios from "axios"

import { Routes } from "@/lib"
import { type CategoryType } from "@/types/CategoryType"

import { type ReactQueryFunction } from ".."

export const useGetCategoriesAsOptions: ReactQueryFunction<
	Schema.CategoriesOptions[],
	{ categoryType: CategoryType, includeSlug?: string }
> = (params, options) => {
	return useQuery({
		queryKey: ["categories", "options", params?.categoryType, params?.includeSlug],
		queryFn: async () => {
			if(!params?.categoryType) return []
			const res = await axios.get(Routes.apiCategoryOptions(params.categoryType, { include: params.includeSlug }))
			return res.data
		},
		enabled: Boolean(params?.categoryType),
		...options,
	})
}
