class OnCall::SchedulesController < ApplicationController
  # @route GET /on_call/schedule (on_call_schedule)
  def show
    authorize :schedule_page, :show?, policy_class: OnCall::SchedulePagePolicy

    OnCall::Periods::EnsureThrough.call(now: Time.current)
    assignment = OnCall::CurrentAssignment.call

    render inertia: "Operations/OnCall/Schedule", props: {
      label: -> { Setting.on_call_label },
      handoff_time: -> { Setting.on_call_handoff_time },
      current: -> { assignment && Dashboard::Stats::OnCallSerializer.one(assignment) },
      periods: -> {
        OnCall::PeriodSerializer.many(
          OnCall::Period
            .where("ends_at > ?", Time.current.last_month.beginning_of_month)
            .order(:starts_at, :created_at)
            .includes(employee: :person),
        )
      },
    }
  end
end
