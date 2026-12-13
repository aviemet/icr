import { useQuery } from "@tanstack/react-query"
import axios from "axios"

import { VIEW_NAMES } from "@/components/Calendar/views/index"
import { Routes } from "@/lib"

import { CALENDAR_SCHEDULE_STALE_TIME_MS, ReactQueryFunction } from ".."

export const useGetHouseholdSchedules: ReactQueryFunction<Schema.CalendarEventsHousehold[], {
	slug: string
	view?: VIEW_NAMES
	date?: string | Date
	start?: string | Date
	end?: string | Date
	timezone?: string
}> = ({ slug, ...params }, options) => {
	return useQuery({
		queryKey: [`households/${slug}/schedule`, params],
		queryFn: async () => {
			const res = await axios.get(Routes.apiHouseholdSchedule(slug, params))
			return res.data
		},
		staleTime: CALENDAR_SCHEDULE_STALE_TIME_MS,
		...options,
	})
}

export const useGetHouseholdScheduleCoverage: ReactQueryFunction<Schema.ClientsCoverage[], {
	slug: string
}> = ({ slug }, options) => {
	return useQuery({
		queryKey: [`households/${slug}/schedule`, "coverage"],
		queryFn: async () => {
			const res = await axios.get(Routes.apiHouseholdScheduleCoverage(slug))
			return res.data
		},
		staleTime: CALENDAR_SCHEDULE_STALE_TIME_MS,
		...options,
	})
}
