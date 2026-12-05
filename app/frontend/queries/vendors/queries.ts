import { useQuery } from "@tanstack/react-query"
import axios from "axios"

import { Routes } from "@/lib"

import { type ReactQueryFunction } from ".."

export const useGetVendorsAsOptions: ReactQueryFunction<Schema.VendorsOptions[]> = (options) => {
	return useQuery({
		queryKey: ["vendors"],
		queryFn: async () => {
			const res = await axios.get(Routes.apiVendorsOptions())
			return res.data
		},
		...options,
	})
}
