import { PhoneNumberFormat, PhoneNumberUtil } from "google-libphonenumber"

import { Presence } from "@/components"

import { PhoneFormatter } from "../PhoneNumber"

const phoneUtil = PhoneNumberUtil.getInstance()

function keepRawNumber(number: string): boolean {
	try {
		const parsed = phoneUtil.parseAndKeepRawInput(number, "US")
		const formatted = phoneUtil.format(parsed, PhoneNumberFormat.NATIONAL)
		const formattedIsDigitsOnly = formatted.replace(/\D/g, "") === formatted
		return formattedIsDigitsOnly && /\D/.test(number)
	} catch{
		return true
	}
}

export function SafePhoneFormatter({ children }: { children?: string | null }) {
	if(!children) return <Presence>{ null }</Presence>
	if(keepRawNumber(children)) return <>{ children }</>

	return <PhoneFormatter>{ children }</PhoneFormatter>
}
