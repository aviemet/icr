import {
	ARFlag,
	BRFlag,
	CNFlag,
	DEFlag,
	DKFlag,
	EEFlag,
	ESFlag,
	FRFlag,
	GBFlag,
	HKFlag,
	IDFlag,
	IRFlag,
	ITFlag,
	JPFlag,
	KRFlag,
	NLFlag,
	NOFlag,
	PLFlag,
	PTFlag,
	RUFlag,
	SEFlag,
	TRFlag,
	TWFlag,
	UAFlag,
	USFlag,
	VNFlag,
	type FlagProps,
} from "mantine-flagpack"
import { type ComponentType } from "react"

export const LANGUAGE_OTHER = "__other__"

type LanguageFlag = ComponentType<FlagProps>

export type LanguageOption = {
	value: string
	label: string
	Flag: LanguageFlag
}

const supportedLocales = [
	"ar",
	"ca",
	"da",
	"de",
	"en",
	"es",
	"et",
	"fa",
	"fr",
	"id",
	"it",
	"ja",
	"ko",
	"nl",
	"no",
	"pl",
	"pt",
	"pt-BR",
	"ru",
	"sv",
	"tr",
	"ua",
	"vi",
	"zh-CN",
	"zh-HK",
	"zh-TW",
] as const

const localeFlagByCode: Record<string, LanguageFlag> = {
	ar: ARFlag,
	ca: ESFlag,
	da: DKFlag,
	de: DEFlag,
	en: USFlag,
	es: ESFlag,
	et: EEFlag,
	fa: IRFlag,
	fr: FRFlag,
	id: IDFlag,
	it: ITFlag,
	ja: JPFlag,
	ko: KRFlag,
	nl: NLFlag,
	no: NOFlag,
	pl: PLFlag,
	pt: PTFlag,
	"pt-BR": BRFlag,
	ru: RUFlag,
	sv: SEFlag,
	tr: TRFlag,
	ua: UAFlag,
	vi: VNFlag,
	"zh-CN": CNFlag,
	"zh-HK": HKFlag,
	"zh-TW": TWFlag,
}

const displayNames = new Intl.DisplayNames(["en"], { type: "language" })

const labelLocaleByCode: Record<string, string> = {
	ua: "uk",
}

function labelForLocale(locale: string): string {
	const lookupLocale = labelLocaleByCode[locale] ?? locale

	try {
		return displayNames.of(lookupLocale) ?? locale
	} catch{
		return locale
	}
}

function flagForLocale(locale: string): LanguageFlag {
	return localeFlagByCode[locale] ?? GBFlag
}

export const languageOptions: LanguageOption[] = supportedLocales
	.map(locale => ({
		value: locale,
		label: labelForLocale(locale),
		Flag: flagForLocale(locale),
	}))
	.sort((left, right) => left.label.localeCompare(right.label))

const languageByValue = new Map(
	languageOptions.map(option => [option.value, option]),
)

export function languageLabel(value?: string | null): string {
	if(!value) return ""

	return languageByValue.get(value)?.label ?? value
}

export function languageOption(value?: string | null): LanguageOption | undefined {
	if(!value) return undefined

	return languageByValue.get(value)
}

export function isLanguageOption(value?: string | null): boolean {
	if(!value) return false

	return languageByValue.has(value)
}
