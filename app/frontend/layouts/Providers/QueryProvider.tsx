import {
	QueryClient,
	QueryClientProvider,
} from "@tanstack/react-query"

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
			{ children }
		</QueryClientProvider>
	)
}
