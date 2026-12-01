import { type RequestPayload } from "@inertiajs/core"
import { router } from "@inertiajs/react"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Group, Stack } from "@/components"
import { TrashIcon } from "@/components/Icons"
import { Routes } from "@/lib"

import {
	FacilitatorTransitionFields,
	type FacilitatorOption,
} from "./FacilitatorTransitionFields"

interface FacilitatorChangeFormProps {
	clientSlug: string
	assignmentId: string
	currentName: string
	currentManagerId: string
	facilitatorOptions: FacilitatorOption[]
	onClose: () => void
	redirectToCaseloads?: boolean
}

export function FacilitatorChangeForm({
	clientSlug,
	assignmentId,
	currentName,
	currentManagerId,
	facilitatorOptions,
	onClose,
	redirectToCaseloads = false,
}: FacilitatorChangeFormProps) {
	const { t } = useTranslation()
	const [managerId, setManagerId] = useState<string | null>(null)
	const [endsAt, setEndsAt] = useState("")
	const [startsAt, setStartsAt] = useState("")
	const [busyAction, setBusyAction] = useState<"reassign" | "unassign" | null>(null)

	const busy = busyAction !== null

	const patchUrl = redirectToCaseloads
		? Routes.caseload(assignmentId)
		: Routes.clientManager(clientSlug, assignmentId)

	const settle = (action: "reassign" | "unassign", data: RequestPayload) => {
		setBusyAction(action)

		router.patch(patchUrl, data, {
			preserveScroll: true,
			onSuccess: () => {
				onClose()
			},
			onError: () => {
				setBusyAction(null)
			},
			onCancel: () => {
				setBusyAction(null)
			},
		})
	}

	const handleUnassign = () => {
		settle("unassign", {
			clients_manager: {
				ends_at: endsAt || undefined,
			},
		})
	}

	const handleReassign = () => {
		if(!managerId || managerId === currentManagerId) return
		if(!endsAt || !startsAt) return

		settle("reassign", {
			clients_manager: {
				manager_id: managerId,
				ends_at: endsAt,
				starts_at: startsAt,
			},
		})
	}

	return (
		<Stack gap="sm">
			<FacilitatorTransitionFields
				facilitatorOptions={ facilitatorOptions }
				currentName={ currentName }
				managerId={ managerId }
				onManagerIdChange={ setManagerId }
				endsAt={ endsAt }
				onEndsAtChange={ setEndsAt }
				startsAt={ startsAt }
				onStartsAtChange={ setStartsAt }
				excludeManagerId={ currentManagerId }
				disabled={ busy }
			/>
			<Group justify="space-between" mt="md">
				<Button
					color="red"
					variant="light"
					leftSection={ <TrashIcon size={ 14 } /> }
					disabled={ busy }
					loading={ busyAction === "unassign" }
					onClick={ handleUnassign }
				>
					{ t("views.clients.show.care.end_assignment") }
				</Button>
				<Group>
					<Button
						variant="default"
						disabled={ busy }
						onClick={ onClose }
					>
						{ t("views.clients.show.care.change_cancel") }
					</Button>
					<Button
						color="green"
						disabled={ busy || !managerId || !endsAt || !startsAt }
						loading={ busyAction === "reassign" }
						onClick={ handleReassign }
					>
						{ t("views.clients.show.care.change_confirm") }
					</Button>
				</Group>
			</Group>
		</Stack>
	)
}
