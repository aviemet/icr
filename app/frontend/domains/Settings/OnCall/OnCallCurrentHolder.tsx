import { useTranslation } from "react-i18next"

import { Anchor, Badge, Paper, Stack, Text } from "@/components"
import { DateTimeFormatter, PhoneFormatter } from "@/components/Formatters"
import { Routes, vars } from "@/lib"

interface OnCallCurrentHolderProps {
	current: Schema.DashboardStatsOnCall | null
}

export function OnCallCurrentHolder({ current }: OnCallCurrentHolderProps) {
	const { t } = useTranslation()

	if(!current) {
		return <Text size="sm" c="dimmed" mt="sm">{ t("views.on_call.settings.current.none") }</Text>
	}

	const dialablePhone = current.phone?.split(" x")[0]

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
				<Text size="xs" c="dimmed">
					<DateTimeFormatter format="dateTimeShort">{ current.starts_at }</DateTimeFormatter>
					{ " - " }
					<DateTimeFormatter format="dateTimeShort">{ current.ends_at }</DateTimeFormatter>
				</Text>
				{ current.overridden && (
					<>
						<Badge variant="light" w="fit-content">{ t("views.on_call.settings.current.assigned_shift") }</Badge>
						{ current.rotation_employee_name && (
							<Text size="xs" c="dimmed">
								{ `${t("views.on_call.settings.current.rotation_holder")}: ${current.rotation_employee_name}` }
							</Text>
						) }
					</>
				) }
			</Stack>
		</Paper>
	)
}
