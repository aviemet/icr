import { useTranslation } from "react-i18next"

import { Box, Link, Presence, Text } from "@/components"
import { DateTimeFormatter } from "@/components/Formatters"
import { CalendarIcon, CoinsIcon, DownloadIcon, HomeIcon, UserGroupIcon, WarningTriangleIcon } from "@/components/Icons"
import { isPendingTermination } from "@/domains/Employees/PendingTermination/isPendingTermination"
import {
	BoardActionGrid,
	BoardActionTile,
	CountChip,
	MetricLine,
	MetricTile,
	TeamMemberList,
	TeamMemberRow,
} from "@/features"
import * as boardPrimitives from "@/features/RecordShow/BoardPrimitives.css"
import { formatter, Routes } from "@/lib"

import { CustomLinks } from "./CustomLinks"
import * as classes from "./Overview.css"

function lastDayBadge(
	employee: { status?: string, inactive_at?: Date | string | null },
	formatLastDay: (date: string) => string,
) {
	if(!isPendingTermination(employee) || employee.inactive_at === undefined || employee.inactive_at === null) {
		return undefined
	}

	return formatLastDay(formatter.datetime.dateEnglish(employee.inactive_at))
}

interface ClientOverviewProps {
	client: Schema.ClientsShow
	canViewOpenShifts?: boolean
	openShiftsCount?: number
}

export function ClientOverview({
	client,
	canViewOpenShifts = false,
	openShiftsCount = 0,
}: ClientOverviewProps) {
	const { t } = useTranslation()
	const formatLastDay = (date: string) => t("views.clients.show.overview.last_day", { date })
	const healthTone = client.active_allergies_count > 0 || client.incident_reports_count > 0
		? "alert"
		: "default"
	const scheduleTone = canViewOpenShifts && openShiftsCount > 0 ? "alert" : "default"

	return (
		<Box className={ boardPrimitives.board }>
			<Box className={ boardPrimitives.tileRow }>
				<MetricTile
					title={ t("views.clients.show.overview.funding") }
					icon={ <CoinsIcon size={ 16 } /> }
				>
					<MetricLine
						label={ t("views.clients.show.overview.uci") }
						value={ <Presence>{ client.uci_number }</Presence> }
					/>
					<MetricLine
						label={ t("views.clients.show.overview.regional_center") }
						value={ <Presence>{ client.referral_label }</Presence> }
					/>
					<MetricLine
						label={ t("views.clients.show.overview.ipp_review") }
						value={ (
							<Presence>
								{ client.ipp_review_on
									? <DateTimeFormatter>{ client.ipp_review_on }</DateTimeFormatter>
									: null }
							</Presence>
						) }
					/>
				</MetricTile>

				<MetricTile
					title={ t("views.clients.show.overview.ihss") }
					icon={ <HomeIcon size={ 16 } /> }
				>
					<MetricLine
						label={ t("views.clients.show.overview.ihss_authorized_hours") }
						value={ <Presence>{ client.ihss_authorized_hours }</Presence> }
					/>
				</MetricTile>

				<MetricTile
					title={ t("views.clients.show.overview.health_alerts") }
					tone={ healthTone }
					icon={ <WarningTriangleIcon size={ 16 } /> }
				>
					<MetricLine
						label={ t("views.clients.show.overview.active_meds") }
						value={ <CountChip value={ client.active_prescriptions_count } /> }
					/>
					<MetricLine
						label={ t("views.clients.show.overview.allergies") }
						value={ <CountChip value={ client.active_allergies_count } alert={ client.active_allergies_count > 0 } /> }
					/>
					<MetricLine
						label={ t("views.clients.show.overview.incidents") }
						value={ <CountChip value={ client.incident_reports_count } alert={ client.incident_reports_count > 0 } /> }
					/>
				</MetricTile>
			</Box>

			<Box className={ classes.secondaryRow }>
				<MetricTile
					title={ t("views.clients.show.overview.care_team") }
					icon={ <UserGroupIcon size={ 16 } /> }
				>
					<TeamMemberList>
						{ client.current_manager
							? (
								<TeamMemberRow
									name={ client.current_manager.person.name }
									role={ t("views.clients.show.overview.manager") }
									avatarColor="brand"
									badges={ [
										t("views.clients.show.overview.lead"),
										lastDayBadge(client.current_manager, formatLastDay),
									].filter(
										(badge): badge is string => badge !== undefined,
									) }
								/>
							)
							: (
								<Text size="sm" c="dimmed">{ t("views.clients.show.overview.none") }</Text>
							) }

						{ client.current_attendants.map(attendant => (
							<TeamMemberRow
								key={ attendant.id }
								name={ attendant.person.name }
								role={ t("views.clients.show.overview.attendants") }
								avatarColor="gray"
								badges={ [
									lastDayBadge(attendant, formatLastDay),
								].filter(
									(badge): badge is string => badge !== undefined,
								) }
							/>
						)) }

						{ client.household && (
							<MetricLine
								label={ t("views.clients.show.overview.household") }
								value={ (
									<Link href={ Routes.household(client.household.slug) }>
										{ client.household.name }
									</Link>
								) }
							/>
						) }
					</TeamMemberList>
				</MetricTile>

				<MetricTile
					title={ t("views.clients.show.overview.quick_links") }
					tone={ scheduleTone }
					icon={ <CalendarIcon size={ 16 } /> }
				>
					{ canViewOpenShifts && (
						<MetricLine
							label={ t("views.clients.show.overview.open_shifts") }
							value={ (
								<CountChip
									value={ openShiftsCount }
									alert={ openShiftsCount > 0 }
								/>
							) }
						/>
					) }
					<BoardActionGrid>
						<BoardActionTile
							href={ Routes.faceSheetClient(client.slug) }
							title={ t("views.clients.show.overview.face_sheet") }
							hint={ t("views.clients.show.overview.face_sheet_hint") }
							icon={ <DownloadIcon size={ 14 } /> }
							external
						/>
						<BoardActionTile
							href={ Routes.scheduleClient(client.slug) }
							title={ t("views.clients.show.overview.schedule") }
							hint={ t("views.clients.show.overview.schedule_hint") }
							icon={ <CalendarIcon size={ 14 } /> }
						/>
					</BoardActionGrid>
					<CustomLinks client={ client } />
				</MetricTile>
			</Box>
		</Box>
	)
}
