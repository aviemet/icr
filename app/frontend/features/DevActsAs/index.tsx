import { router } from "@inertiajs/react"
import { Drawer, Stack, Text, Button, Group, UnstyledButton, ActionIcon, Loader, Center } from "@mantine/core"
import { useDisclosure } from "@mantine/hooks"
import { useQuery } from "@tanstack/react-query"
import clsx from "clsx"
import { useTranslation } from "react-i18next"

import { UserSettingsIcon } from "@/components/Icons"
import { Routes } from "@/lib"
import { usePageProps, type ActsAsCandidate } from "@/lib/hooks"

import * as classes from "./DevActsAs.css"

function candidateLabel(candidate: ActsAsCandidate, userFallback: string) {
	const roleParts = [candidate.agency_role, candidate.job_title].filter(Boolean)
	return roleParts.length > 0 ? roleParts.join(" / ") : userFallback
}

export function DevActsAsBanner() {
	const { t } = useTranslation()
	const { auth } = usePageProps()
	const actsAs = auth.acts_as

	if(!actsAs?.active || !actsAs.acting_user) return null

	const actingUser = actsAs.acting_user
	const displayName = actingUser.name || actingUser.email

	const stopActsAs = () => {
		router.delete(Routes.devActsAs(), {
			preserveScroll: true,
		})
	}

	return (
		<div className={ classes.banner }>
			<Text size="sm">
				{ t("views.common.dev_acts_as.acting_as", { name: displayName }) }
				{ actingUser.agency_role ? ` (${candidateLabel(actingUser, t("views.common.dev_acts_as.user"))})` : "" }
			</Text>
			<Button size="compact-sm" variant="light" color="yellow" onClick={ stopActsAs }>
				{ t("views.common.dev_acts_as.stop") }
			</Button>
		</div>
	)
}

async function fetchActsAsCandidates() {
	const { default: axios } = await import("axios")
	const response = await axios.get<{ candidates: ActsAsCandidate[] }>(Routes.candidatesDevActsAs())
	return response.data.candidates
}

export function DevActsAsButton() {
	const { t } = useTranslation()
	const { auth } = usePageProps()
	const actsAs = auth.acts_as
	const [opened, { open, close }] = useDisclosure(false)

	const candidatesQuery = useQuery({
		queryKey: ["dev-acts-as-candidates"],
		queryFn: fetchActsAsCandidates,
		enabled: opened,
		staleTime: 60_000,
	})

	if(!actsAs) return null

	const actingUser = actsAs.acting_user
	const activeCandidateId = actingUser?.id
	const userFallback = t("views.common.dev_acts_as.user")
	const candidates = candidatesQuery.data ?? []

	const startActsAs = (userId: string) => {
		router.post(Routes.devActsAs(), { user_id: userId }, {
			preserveScroll: true,
			onSuccess: () => close(),
		})
	}

	const stopActsAs = () => {
		router.delete(Routes.devActsAs(), {
			preserveScroll: true,
			onSuccess: () => close(),
		})
	}

	return (
		<>
			<ActionIcon
				size="sm"
				variant={ actsAs.active ? "light" : "default" }
				color={ actsAs.active ? "yellow" : "gray" }
				onClick={ open }
				aria-label={ t("views.common.dev_acts_as.aria_label") }
				title={ t("views.common.dev_acts_as.title") }
			>
				<UserSettingsIcon size={ 18 } />
			</ActionIcon>

			<Drawer
				opened={ opened }
				onClose={ close }
				position="right"
				title={ t("views.common.dev_acts_as.title") }
				padding="md"
			>
				<Stack gap="sm">
					{ actsAs.active && (
						<Group justify="space-between">
							<Text size="sm" c="dimmed">
								{ t("views.common.dev_acts_as.signed_in_as", {
									name: actsAs.true_user.name || actsAs.true_user.email,
								}) }
							</Text>
							<Button size="compact-sm" variant="default" onClick={ stopActsAs }>
								{ t("views.common.dev_acts_as.stop_acting_as") }
							</Button>
						</Group>
					) }

					{ candidatesQuery.isFetching && (
						<Center py="md">
							<Loader size="sm" />
						</Center>
					) }

					{ !candidatesQuery.isFetching && candidates.map(candidate => (
						<UnstyledButton
							key={ candidate.id }
							className={ clsx(
								classes.candidateRow,
								candidate.id === activeCandidateId && classes.candidateRowActive,
							) }
							onClick={ () => {
								if(candidate.id === actsAs.true_user.id) {
									stopActsAs()
								} else {
									startActsAs(candidate.id)
								}
							} }
						>
							<div>
								<Text size="sm" fw={ 600 }>
									{ candidate.name || candidate.email }
								</Text>
								<Text size="xs" c="dimmed">
									{ candidate.email }
								</Text>
								<Text size="xs" c="dimmed">
									{ candidateLabel(candidate, userFallback) }
								</Text>
							</div>
							<Text size="xs" c="dimmed">
								{ candidate.id === activeCandidateId
									? t("views.common.status.active")
									: t("views.common.dev_acts_as.act_as") }
							</Text>
						</UnstyledButton>
					)) }
				</Stack>
			</Drawer>
		</>
	)
}
