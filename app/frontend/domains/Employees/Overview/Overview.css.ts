import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const interviewList = css`
	display: flex;
	flex-direction: column;
	gap: 0;
	border: 1px solid light-dark(${ vars.colors.gray[3] }, ${ vars.colors.dark[4] });
	border-radius: ${ vars.radius.md };
	overflow: hidden;
`
