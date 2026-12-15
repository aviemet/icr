import { type EventResources } from "@/components/Calendar"

export function isScheduleResources<TResources extends EventResources>(
	resources: EventResources | undefined,
): resources is TResources {
	if(resources === undefined) return false

	return "client" in resources || "employee" in resources || "support_contact" in resources
}
