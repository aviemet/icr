import { i18n } from "@/lib/i18n"

export interface GeoFix {
	latitude: number
	longitude: number
	accuracyMeters: number
}

export type GeoCaptureResult =
  | { status: "ok", fix: GeoFix }
  | { status: "denied", message: string }
  | { status: "unavailable", message: string }
  | { status: "timeout", message: string }

export function captureCurrentPosition(
	geolocation: Geolocation | undefined = typeof navigator !== "undefined" ? navigator.geolocation : undefined,
): Promise<GeoCaptureResult> {
	if(!geolocation) {
		return Promise.resolve({
			status: "unavailable",
			message: i18n.t("views.evv.clock.geo_unsupported"),
		})
	}

	return new Promise((resolve) => {
		geolocation.getCurrentPosition(
			(position) => {
				resolve({
					status: "ok",
					fix: {
						latitude: position.coords.latitude,
						longitude: position.coords.longitude,
						accuracyMeters: position.coords.accuracy,
					},
				})
			},
			(error) => {
				if(error.code === error.PERMISSION_DENIED) {
					resolve({
						status: "denied",
						message: i18n.t("views.evv.clock.geo_denied"),
					})
					return
				}
				if(error.code === error.TIMEOUT) {
					resolve({
						status: "timeout",
						message: i18n.t("views.evv.clock.geo_timeout"),
					})
					return
				}
				resolve({
					status: "unavailable",
					message: i18n.t("views.evv.clock.geo_unavailable"),
				})
			},
			{
				enableHighAccuracy: true,
				timeout: 10000,
				maximumAge: 0,
			},
		)
	})
}
