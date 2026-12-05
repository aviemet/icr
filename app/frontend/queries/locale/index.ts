import { useQuery } from "@tanstack/react-query"
import axios from "axios"

import { Routes } from "@/lib"

import { type ReactQueryFunction } from ".."

export const useGetCurrencies: ReactQueryFunction<Schema.CurrencyOption[]> = options => {
	return useQuery({
		queryKey: ["currencies"],
		queryFn: async () => {
			const res = await axios.get(Routes.apiCurrencies())
			return res.data
		},
		...options,
	})
}

export const useGetTimezones: ReactQueryFunction<Record<string, Schema.TimezoneOption["items"]>> = options => {
	return useQuery({
		queryKey: ["timezones"],
		queryFn: async () => {
			const res = await axios.get(Routes.apiTimezones())
			return res.data
		},
		...options,
	})
}

export const useGetPayPeriodTypes: ReactQueryFunction<Schema.PayPeriodOption> = options => {
	return useQuery({
		queryKey: ["payPeriodTypes"],
		queryFn: async () => {
			const res = await axios.get(Routes.apiPayPeriods())
			return res.data
		},
		...options,
	})
}

export const useGetLanguages: ReactQueryFunction<{ value: string, label: string }[]> = options => {
	return useQuery({
		queryKey: ["languages"],
		queryFn: async () => {
			const res = await axios.get(Routes.apiLanguages())
			return res.data
		},
		...options,
	})
}
