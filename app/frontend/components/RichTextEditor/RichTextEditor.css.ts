import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const root = css`
	.ProseMirror {
		min-height: calc(${ vars.fontSizes.md } * 1.55 * 5);
	}
`
