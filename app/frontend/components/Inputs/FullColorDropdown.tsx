import {
	CheckIcon,
	ColorPicker,
	ColorSwatch,
	Group,
	Stack,
	Text,
	rem,
	useMantineTheme,
} from "@mantine/core"
import React, { useMemo, useState } from "react"

import {
	BRAND_COLOR_MAX_LIGHTNESS,
	BRAND_COLOR_MIN_LIGHTNESS,
	BRAND_PALETTE,
	DEFAULT_BRAND_COLOR,
	hexToHsl,
	hslToHex,
	normalizeColor,
	resolveColor,
} from "@/lib/brandColor"

import { TextInput } from "./TextInput"

const EXCLUDED_SWATCH_COLORS = new Set(["dark", "gray", BRAND_PALETTE])
const FREE_MIN_LIGHTNESS = 0.05
const FREE_MAX_LIGHTNESS = 0.95

interface FullColorDropdownProps {
	value: string
	setValue: (color: string) => void
	restrictLightness: boolean
	footer?: React.ReactNode
}

export function FullColorDropdown({ value, setValue, restrictLightness, footer }: FullColorDropdownProps) {
	const theme = useMantineTheme()
	const [hexDraft, setHexDraft] = useState<string | null>(null)
	const resolvedValue = resolveColor(value || DEFAULT_BRAND_COLOR, restrictLightness)
	const minLightness = restrictLightness ? BRAND_COLOR_MIN_LIGHTNESS : FREE_MIN_LIGHTNESS
	const maxLightness = restrictLightness ? BRAND_COLOR_MAX_LIGHTNESS : FREE_MAX_LIGHTNESS
	const lightness = Math.round((hexToHsl(resolvedValue)?.l || 0.45) * 100)

	const paletteNames = useMemo(
		() => Object.keys(theme.colors).filter(color => !EXCLUDED_SWATCH_COLORS.has(color)),
		[theme.colors],
	)

	const commit = (nextColor: string) => {
		setValue(resolveColor(nextColor, restrictLightness))
	}

	const handleLightnessChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		const hsl = hexToHsl(resolvedValue) || { h: 210, s: 0.8, l: 0.45 }
		commit(hslToHex(hsl.h, hsl.s, Number(event.currentTarget.value) / 100))
	}

	const handleHexChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		const nextDraft = event.currentTarget.value
		setHexDraft(nextDraft)
		if(normalizeColor(nextDraft) !== null) commit(nextDraft)
	}

	const hexInvalid = hexDraft !== null && hexDraft.trim() !== "" && normalizeColor(hexDraft) === null

	return (
		<Stack gap="sm" maw={ 260 }>
			<Stack gap={ 4 }>
				<Text size="xs" c="dimmed">Presets</Text>
				<Group gap={ 4 }>
					{ paletteNames.map(paletteName => {
						const shade = theme.colors[paletteName]?.[6]
						if(!shade) return null
						const selected = resolveColor(shade, restrictLightness) === resolvedValue

						return (
							<ColorSwatch
								key={ paletteName }
								color={ shade }
								component="button"
								type="button"
								onClick={ () => commit(shade) }
								radius="sm"
								size={ 22 }
								style={ { cursor: "pointer", color: "#fff" } }
							>
								{ selected && <CheckIcon width={ rem(10) } height={ rem(10) } /> }
							</ColorSwatch>
						)
					}) }
				</Group>
			</Stack>

			<Stack gap={ 4 }>
				<Text size="xs" c="dimmed">Custom</Text>
				<ColorPicker
					format="hex"
					value={ resolvedValue }
					onChange={ commit }
					fullWidth
				/>
			</Stack>

			<Stack gap={ 4 }>
				<Text size="xs" c="dimmed">
					Lightness ({ Math.round(minLightness * 100) }%-
					{ Math.round(maxLightness * 100) }%)
				</Text>
				<input
					type="range"
					min={ Math.round(minLightness * 100) }
					max={ Math.round(maxLightness * 100) }
					value={ lightness }
					onChange={ handleLightnessChange }
					style={ { width: "100%" } }
				/>
			</Stack>

			<TextInput
				wrapper={ false }
				size="xs"
				aria-label="Hex color"
				placeholder="#228be6"
				value={ hexDraft ?? resolvedValue }
				onChange={ handleHexChange }
				onBlur={ () => setHexDraft(null) }
				error={ hexInvalid }
			/>

			{ footer }
		</Stack>
	)
}
