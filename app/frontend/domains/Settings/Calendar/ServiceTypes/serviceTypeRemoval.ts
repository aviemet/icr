export function removalMessageKey(serviceType: Pick<Schema.ServiceTypesIndex, "system" | "in_use">) {
	return serviceType.system || serviceType.in_use
		? "views.settings.calendar.service_types_remove_confirm_disable"
		: "views.settings.calendar.service_types_remove_confirm_delete"
}
