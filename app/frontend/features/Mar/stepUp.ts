export interface StepUpState {
	verified: boolean
	expires_at: string | null
}

export const isStepUpFresh = (state: StepUpState, now: Date = new Date()) => {
	if(!state.verified || !state.expires_at) return false
	return new Date(state.expires_at).getTime() > now.getTime()
}
