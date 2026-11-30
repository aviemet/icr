import { router } from "@inertiajs/react"
import { type useModals } from "@mantine/modals"

import { confirmBusyAction } from "@/features"
import { Routes } from "@/lib"
import { i18n } from "@/lib/i18n"

type ModalsClient = ReturnType<typeof useModals>

export function cancelPendingTermination(options: {
	modals: ModalsClient
	employeeSlug: string
	employeeName: string
}) {
	confirmBusyAction({
		modals: options.modals,
		title: i18n.t("views.employees.pending_termination.cancel_modal_title"),
		children: i18n.t("views.employees.pending_termination.cancel_modal_body", {
			name: options.employeeName,
		}),
		confirmLabel: i18n.t("views.employees.pending_termination.confirm_cancel"),
		cancelLabel: i18n.t("views.employees.pending_termination.keep_scheduled"),
		confirmColor: "red",
		run: () => new Promise<void>((resolve, reject) => {
			router.delete(
				Routes.pendingTerminationEmployee(options.employeeSlug),
				{
					onSuccess: () => resolve(),
					onError: () => reject(new Error("Failed to cancel pending termination")),
				},
			)
		}),
	})
}
