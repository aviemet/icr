import clsx from "clsx"

import { Group, Text } from "@/components"
import { PRODUCT_NAME } from "@/lib"

import * as classes from "./ProductLogo.css"

export function ProductLogo() {
	return (
		<Group gap="sm" wrap="nowrap" className={ clsx(classes.lockup) }>
			<img
				src="/icon.svg"
				alt=""
				width={ 32 }
				height={ 32 }
				className={ clsx(classes.mark) }
			/>
			<Text fw={ 700 } size="lg">{ PRODUCT_NAME }</Text>
		</Group>
	)
}
