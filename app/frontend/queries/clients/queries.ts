import { useQuery } from "@tanstack/react-query"
import axios from "axios"

import { VIEW_NAMES } from "@/components/Calendar/views/index"
import { Routes } from "@/lib"

import { CALENDAR_SCHEDULE_STALE_TIME_MS, ReactQueryFunction } from ".."

export interface AttendantRequirementFacet {
	id: string
	name: string
}

export interface AttendantTrainingFacet {
	id: string
	name: string
	required: boolean
}

export interface AttendantCredentialFacet {
	type: string
	name: string
}

export interface AttendantMatchingTagFacet {
	id: string
	name: string
}

export interface AttendantCandidate {
	id: string
	name: string
	met_requirement_ids: string[]
	met_training_ids: string[]
	met_credential_types: string[]
	met_matching_tag_ids: string[]
	unmet_names: string[]
}

export interface ClientAttendantOptionsPayload {
	facets: {
		requirements: AttendantRequirementFacet[]
		trainings: AttendantTrainingFacet[]
		credentials: AttendantCredentialFacet[]
		matching_tags: AttendantMatchingTagFacet[]
	}
	employees: AttendantCandidate[]
	assigned: AttendantCandidate[]
}

export const useGetClientsAsOptions: ReactQueryFunction<Schema.ClientsOptions[]> = (options) => {
	return useQuery({
		queryKey: ["clients"],
		queryFn: async () => {
			const res = await axios.get(Routes.apiClientsOptions())
			return res.data
		},
		...options,
	})
}

export const useGetClientAttendantOptions: ReactQueryFunction<
	ClientAttendantOptionsPayload,
	{ slug: string }
> = ({ slug }, options) => {
	return useQuery({
		queryKey: ["clients", slug, "attendant_options"],
		queryFn: async () => {
			const res = await axios.get(Routes.apiClientAttendantOptions(slug))
			return res.data
		},
		...options,
	})
}

export const useGetClientSchedules: ReactQueryFunction<Schema.CalendarEventsClient[], {
	slug: string
	view?: VIEW_NAMES
	date?: string | Date
	start?: string | Date
	end?: string | Date
	timezone?: string
}> = ({ slug, ...params }, options) => {
	return useQuery({
		queryKey: [`clients/${slug}/schedule`, params],
		queryFn: async () => {
			const res = await axios.get(Routes.apiClientSchedule(slug, params))
			return res.data
		},
		staleTime: CALENDAR_SCHEDULE_STALE_TIME_MS,
		...options,
	})
}

export const useGetClientScheduleCoverage: ReactQueryFunction<Schema.ClientsCoverage, {
	slug: string
}> = ({ slug }, options) => {
	return useQuery({
		queryKey: [`clients/${slug}/schedule`, "coverage"],
		queryFn: async () => {
			const res = await axios.get(Routes.apiClientScheduleCoverage(slug))
			return res.data
		},
		staleTime: CALENDAR_SCHEDULE_STALE_TIME_MS,
		...options,
	})
}
