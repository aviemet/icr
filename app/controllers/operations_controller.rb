class OperationsController < ApplicationController
  # @route GET /operations (operations)
  def show
    authorize :operations, :show?

    overview = Operations::Overview.new(current_user)

    render inertia: "Operations/Show", props: {
      incidents: -> { overview.incidents&.then { |incidents| Operations::Overview::IncidentsSerializer.one(incidents) } },
      on_call: -> { overview.on_call&.then { |on_call| Operations::Overview::OnCallSerializer.one(on_call) } },
      medications: -> { overview.medications },
    }
  end
end
