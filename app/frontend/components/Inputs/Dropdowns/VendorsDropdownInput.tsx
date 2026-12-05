import { isEmpty } from "es-toolkit/compat"
import React from "react"

import { Select } from "@/components/Inputs"
import { useGetVendorsAsOptions } from "@/queries/vendors"

import { type AsyncDropdown } from "."

interface ItemsDropdownProps extends Omit<AsyncDropdown<Schema.VendorsOptions>, "name"> {
	ref?: React.Ref<HTMLInputElement>
	name?: string
}

export function VendorsDropdown({
	label = "Vendor",
	name = "vendor_id",
	initialData,
	value,
	ref,
	...props
}: ItemsDropdownProps) {
	const { data, isStale, refetch } = useGetVendorsAsOptions({
		initialData,
	})

	return <Select
		ref={ ref }
		label={ label }
		name={ name }
		options={ !data
			? []
			: data.map(vendor => ({
				label: vendor.name,
				value: vendor.id,
			}))
		}
		onDropdownOpen={ () => {
			if(isEmpty(data) || isStale) refetch()
		} }
		searchable
		clearable
		value={ value }
		{ ...props }
	/>
}
