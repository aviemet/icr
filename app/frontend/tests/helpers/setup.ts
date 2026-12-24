import "@testing-library/jest-dom/vitest"

import i18n from "i18next"
import { initReactI18next } from "react-i18next"
import { beforeEach } from "vitest"

import en from "@/lib/locales/en.json"

class ResizeObserverStub {
	observe() {}
	unobserve() {}
	disconnect() {}
}

if(typeof globalThis.ResizeObserver === "undefined") {
	globalThis.ResizeObserver = ResizeObserverStub
}

// jsdom has no matchMedia. Defined before every test so a file that overrides it
// (for example to report a match) cannot leak into the next test.
beforeEach(() => {
	if(typeof window === "undefined") return

	Object.defineProperty(window, "matchMedia", {
		writable: true,
		configurable: true,
		value: (query: string) => ({
			matches: false,
			media: query,
			onchange: null,
			addListener: () => {},
			removeListener: () => {},
			addEventListener: () => {},
			removeEventListener: () => {},
			dispatchEvent: () => false,
		}),
	})
})

if(!i18n.isInitialized) {
	// eslint-disable-next-line import/no-named-as-default-member
	void i18n.use(initReactI18next).init({
		lng: "en",
		fallbackLng: "en",
		resources: {
			en: {
				translation: en.en,
			},
		},
		interpolation: {
			escapeValue: false,
			prefix: "%{",
			suffix: "}",
		},
	})
}
