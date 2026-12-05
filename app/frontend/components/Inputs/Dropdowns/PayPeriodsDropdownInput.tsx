import { isEmpty } from "es-toolkit/compat"
import React from "react"

import { Select as InputSelect } from "@/components/Inputs"
import { useGetPayPeriodTypes } from "@/queries/locale"

import { type AsyncDropdown } from "."

export interface PayPeriodsDropdownProps extends AsyncDropdown<Schema.PayPeriodOption[number]> {
	ref?: React.Ref<HTMLInputElement>
}

export function PayPeriodsDropdown({
	label = "PayPeriod",
	name = "payPeriod",
	ref,
	...props
}: PayPeriodsDropdownProps) {
	const { data, refetch } = useGetPayPeriodTypes({
		staleTime: Infinity,
	})

	return <InputSelect
		ref={ ref }
		label={ label }
		name={ name }
		options={ data || [] }
		onDropdownOpen={ () => {
			if(isEmpty(data)) refetch()
		} }
		searchable
		clearable
		{ ...props }
	/>
}
