class PagesController < ApplicationController
  # @route GET / (root)
  def dashboard
    authorize :dashboard, :show?

    render inertia: "Dashboard", props: {
      dashboard: Dashboard::StatsSerializer.render(Dashboard::Stats.new(current_user).payload),
      medications: -> { medication_summary },
    }
  end

  private

  def medication_summary
    return unless Flipper.enabled?(:medication_administration, current_user)
    return unless policy(Mar::Administration).oversee?

    queues = Mar::OversightQueues.for(current_user)
    { counts: queues.counts, caseload_only: queues.caseload_only }
  end
end
