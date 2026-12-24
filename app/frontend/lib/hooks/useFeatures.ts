import { useCallback } from "react"

import { type SharedInertiaProps, usePageProps } from "./usePageProps"

export type FeatureKey = keyof SharedInertiaProps["features"]

export function useFeatures() {
	const { features } = usePageProps()

	const enabled = useCallback((feature: FeatureKey) => {
		return Boolean(features?.[feature])
	}, [features])

	return { enabled, features }
}
