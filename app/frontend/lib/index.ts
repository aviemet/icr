export * as Routes from "./routes/routes"
export * as formatter from "./formatters"

export * from "./uuid"
export * from "./strings"
export * from "./sirTitle"
export * from "./collections"
export * from "./forms"
export * from "./theme"
export * from "./productName"
export * from "./units"
export * from "./categories"
export * from "./colors"
export * from "./http"
export * from "./maps"
export * from "./withLayout"

export const polymorphicRoute = (model: string, param: string | number) => {
	// @ts-ignore
	return Routes[camelize(model)](param)
}

export * from "./mergeRefs"
export { invariant } from "./invariant"
