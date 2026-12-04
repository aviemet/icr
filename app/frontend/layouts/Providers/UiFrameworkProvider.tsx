import { generateColors } from "@mantine/colors-generator"
import { MantineProvider, createTheme, type CSSVariablesResolver, type MantineColorsTuple } from "@mantine/core"
import { DatesProvider } from "@mantine/dates"
import { ModalsProvider } from "@mantine/modals"
import { Notifications } from "@mantine/notifications"
import { ContextMenuProvider } from "mantine-contextmenu"
import { useMemo } from "react"

import { Flash } from "@/components"
import { BRAND_PALETTE, clampBrandColor, DEFAULT_BRAND_COLOR } from "@/lib/brandColor"
import { resolveFirstDayOfWeek } from "@/lib/firstDayOfWeek"
import { useInit, usePageProps } from "@/lib/hooks"
import { cssVariablesResolver as themeCssVariablesResolver, theme as themeObject } from "@/lib/theme"

import { themeFontOverridesForPreferences } from "./fontFamilyForPreferences"

import "./reset.css"
import "@mantine/core/styles.css"
import "@mantine/tiptap/styles.css"
import "@mantine/dates/styles.css"
import "@mantine/notifications/styles.css"
import "mantine-contextmenu/styles.layer.css"
import "@mantine/spotlight/styles.css"
import "mantine-datatable/styles.css"
import "./global.css"

export function UiFrameworkProvider({ children }: { children: React.ReactNode }) {
	const { settings, auth } = usePageProps()
	const brandHex = clampBrandColor(settings?.primary_color || DEFAULT_BRAND_COLOR)
	const firstDayOfWeek = resolveFirstDayOfWeek(settings?.first_day_of_week)
	const dyslexiaFont = auth?.user?.user_preferences?.dyslexia_font === true

	const brandColors = useMemo(
		(): MantineColorsTuple => generateColors(brandHex),
		[brandHex],
	)

	const theme = useMemo(() => {
		const fontOverrides = themeFontOverridesForPreferences(dyslexiaFont)

		return createTheme({
			...themeObject,
			...fontOverrides,
			...(fontOverrides.headings
				? {
					headings: {
						...themeObject.headings,
						...fontOverrides.headings,
					},
				}
				: {}),
			colors: {
				...themeObject.colors,
				[BRAND_PALETTE]: brandColors,
			},
			primaryColor: BRAND_PALETTE,
		})
	}, [brandColors, dyslexiaFont])

	const cssVariablesResolver = useMemo((): CSSVariablesResolver => {
		return (resolverTheme) => {
			const themeVariables = themeCssVariablesResolver(resolverTheme)
			const variables: Record<string, string> = { ...themeVariables.variables }
			const dark: Record<string, string> = { ...themeVariables.dark }
			const light: Record<string, string> = { ...themeVariables.light }
			const palette = resolverTheme.colors[BRAND_PALETTE]

			palette?.forEach((value, index) => {
				variables[`--mantine-color-primary-${index}`] = value
			})

			const filled = palette?.[6]
			const lightValue = palette?.[1]
			const filledHover = palette?.[7]
			const lightHover = palette?.[2]

			if(filled) {
				variables["--mantine-primary-color-filled"] = filled
				dark["--mantine-color-primary-filled"] = filled
				light["--mantine-color-primary-filled"] = filled
			}
			if(filledHover) {
				variables["--mantine-primary-color-filled-hover"] = filledHover
				dark["--mantine-color-primary-filled-hover"] = filledHover
				light["--mantine-color-primary-filled-hover"] = filledHover
			}
			if(lightValue) {
				dark["--mantine-color-primary-light"] = lightValue
				light["--mantine-color-primary-light"] = lightValue
			}
			if(lightHover) {
				dark["--mantine-color-primary-light-hover"] = lightHover
				light["--mantine-color-primary-light-hover"] = lightHover
			}

			return {
				variables,
				dark,
				light,
			}
		}
	}, [])

	useInit(() => {
		if(import.meta.env.MODE === "development") {
			// eslint-disable-next-line no-console
			console.log({ theme, brandHex })
		}
	})

	return (
		<MantineProvider
			theme={ theme }
			defaultColorScheme="dark"
			cssVariablesResolver={ cssVariablesResolver }
		>
			<DatesProvider settings={ { firstDayOfWeek } }>
				<ContextMenuProvider>
					<ModalsProvider labels={ { confirm: "Submit", cancel: "Cancel" } }>
						<Notifications />
						<Flash />
						{ children }
					</ModalsProvider>
				</ContextMenuProvider>
			</DatesProvider>
		</MantineProvider>
	)
}
