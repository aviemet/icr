class PagesController < ApplicationController
  # @route GET / (root)
  def dashboard
    authorize :dashboard, :show?

    render inertia: "Dashboard", props: {
      dashboard: Dashboard::StatsSerializer.render(Dashboard::Stats.new(current_user).payload),
    }
  end
end
