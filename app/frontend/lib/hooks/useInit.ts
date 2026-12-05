import { useEffect, useState } from "react"

export function useInit(cb: () => void | (() => void)) {
	const [initialCallback] = useState(() => cb)

	useEffect(() => {
		return initialCallback()
	}, [initialCallback])
}
