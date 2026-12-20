import { useTranslation } from "react-i18next"

import { Anchor, Group, Paper, Stack, Text } from "@/components"
import { DateTimeFormatter, PhoneFormatter } from "@/components/Formatters"
import { Routes, vars } from "@/lib"

interface OnCallCurrentTileProps {
	current: Schema.DashboardStatsOnCall | null
	showSpan?: boolean
	compact?: boolean
}

export function OnCallCurrentTile({ current, showSpan = true, compact = false }: OnCallCurrentTileProps) {
	const { t } = useTranslation()

	if(!current) {
		return <Text size="sm" c="dimmed" mt={ compact ? 0 : "sm" }>{ t("views.on_call.settings.current.none") }</Text>
	}

	const dialablePhone = current.phone?.split(" x")[0]

	if(compact) {
		return (
			<Stack gap={ 4 }>
				<Text size="xs" c="dimmed" tt="uppercase" fw={ 600 }>{ t("views.on_call.settings.current.heading") }</Text>
				<Paper
					withBorder
					radius="sm"
					px="sm"
					py={ 6 }
					bd={ `2px solid ${current.employee_color ?? vars.colors.gray[6]}` }
					bg={ `light-dark(${vars.colors.gray[0]}, ${vars.colors.dark[7]})` }
				>
					<Group gap="sm" align="baseline" wrap="wrap">
						<Anchor href={ Routes.employee(current.employee_slug) } fw={ 600 } size="sm">{ current.employee_name }</Anchor>
						<Text size="sm">
							{ dialablePhone ? <PhoneFormatter>{ dialablePhone }</PhoneFormatter> : t("views.on_call.settings.current.no_phone") }
						</Text>
					</Group>
				</Paper>
			</Stack>
		)
	}

	return (
		<Paper
			withBorder
			radius="sm"
			px="sm"
			py="xs"
			mt="sm"
			bd={ `2px solid ${current.employee_color ?? vars.colors.gray[6]}` }
			bg={ `light-dark(${vars.colors.gray[0]}, ${vars.colors.dark[7]})` }
		>
			<Stack gap={ 4 }>
				<Text size="xs" c="dimmed" tt="uppercase" fw={ 600 }>{ t("views.on_call.settings.current.heading") }</Text>
				<Anchor href={ Routes.employee(current.employee_slug) } fw={ 600 } size="sm">{ current.employee_name }</Anchor>
				<Text size="sm">
					{ dialablePhone ? <PhoneFormatter>{ dialablePhone }</PhoneFormatter> : t("views.on_call.settings.current.no_phone") }
				</Text>
				{ showSpan && (
					<Text size="xs" c="dimmed">
						<DateTimeFormatter format="dateTimeLong">{ current.starts_at }</DateTimeFormatter>
						{ " - " }
						<DateTimeFormatter format="dateTimeLong">{ current.ends_at }</DateTimeFormatter>
					</Text>
				) }
			</Stack>
		</Paper>
	)
}
