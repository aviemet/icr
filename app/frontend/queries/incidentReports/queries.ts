import { useQuery } from "@tanstack/react-query"
import axios from "axios"

import { Routes } from "@/lib"

import { type ReactQueryFunction } from ".."

export type IncidentReportOption = {
	id: string
	label: string
}

export const useGetIncidentReportsAsOptions: ReactQueryFunction<IncidentReportOption[]> = (options) => {
	return useQuery({
		queryKey: ["incidentReports"],
		queryFn: async () => {
			const res = await axios.get(Routes.apiIncidentReportsOptions())
			return res.data
		},
		...options,
	})
}
