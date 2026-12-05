import {
	QueryClient,
	QueryClientProvider,
} from "@tanstack/react-query"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"

export interface QueryProviderProps {
	children: React.ReactNode
}

const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			staleTime: 30_000,
		},
	},
})

export function QueryProvider({ children }: QueryProviderProps) {
	return (
		<QueryClientProvider client={ queryClient }>
			{ process.env.NODE_ENV && process.env.NODE_ENV === "development" && <ReactQueryDevtools buttonPosition="top-right" /> }
			{ children }
		</QueryClientProvider>
	)
}
