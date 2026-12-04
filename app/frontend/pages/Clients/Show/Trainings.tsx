import { ClientTrainings } from "@/domains/Clients/Trainings"

import { type ShowClientProps } from "."

const Trainings = ({ client, training_options = [] }: ShowClientProps) => {
	return <ClientTrainings client={ client } trainingOptions={ training_options } />
}

export default Trainings
