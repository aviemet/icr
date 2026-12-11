export type PeriodLifecycle = "open" | "calculated" | "finalized"

export type PeriodViewerRole = "director" | "facilitator"

export function periodLifecycleLabel(status: string, translate: (key: string) => string) {
	switch(status) {
		case "calculated":
			return translate("views.pay_periods.index.lifecycle.calculated")
		case "finalized":
			return translate("views.pay_periods.index.lifecycle.closed")
		case "open":
		default:
			return translate("views.pay_periods.index.lifecycle.collecting")
	}
}

export function periodNextActionKey(
	status: string,
	role: PeriodViewerRole,
	calculationInvalidated = false,
): string {
	if(status === "finalized") {
		return role === "director"
			? "views.pay_periods.show.next_action.director_closed"
			: "views.pay_periods.show.next_action.facilitator_closed"
	}

	if(status === "calculated") {
		return role === "director"
			? "views.pay_periods.show.next_action.director_calculated"
			: "views.pay_periods.show.next_action.facilitator_calculated"
	}

	if(role === "director" && calculationInvalidated) {
		return "views.pay_periods.show.next_action.director_invalidated"
	}

	return role === "director"
		? "views.pay_periods.show.next_action.director_collecting"
		: "views.pay_periods.show.next_action.facilitator_collecting"
}

export function periodRunStatusLabel(status: string, translate: (key: string) => string) {
	return periodLifecycleLabel(status, translate)
}
