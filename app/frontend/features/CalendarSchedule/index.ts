export {
	attendantColor,
	shiftEventColor,
	type ColorMappedClient,
	type ColorMappedEmployee,
} from "./attendantColor"
export {
	CATEGORY_EVENT_COLOR,
	coverageWindowFor,
	deriveCoverageGaps,
	isCoverageEvent,
	MAX_CONSECUTIVE_OPEN_DAYS,
	OPEN_SHIFT_COLOR,
	type CoverageInterval,
	type CoverageSource,
	type CoverageWindow,
} from "./coverage"
export { CalendarEventPreview } from "./CalendarEventPreview"
export { openShiftEvents } from "./openShiftEvents"
export { HighlightOpenShiftsSwitch } from "./HighlightOpenShiftsSwitch"
export { useOpenShiftHighlight } from "./useOpenShiftHighlight"
export {
	recurrenceResources,
	type ExpandablePattern,
	type ScheduleRecurrenceResources,
} from "./recurrenceResources"
export { SchedulePage } from "./SchedulePage"
export {
	scheduleEventBase,
	scheduleEventResourceFields,
	type ScheduleEventResourceFields,
	type ScheduleEventSource,
} from "./scheduleEvent"
export { scheduleEventTitle, type ScheduleTitleAssignment, type ScheduleTitleEmployee } from "./scheduleEventTitle"
export { serviceTypeAdornments } from "./serviceTypeAdornments"
export {
	specialEventAdornments,
	specialEventSettingKey,
	useSpecialEventAdornments,
	type SpecialEventAdornmentField,
	type SpecialEventPrefix,
	type SpecialEventSettingKey,
} from "./specialEventAdornments"
