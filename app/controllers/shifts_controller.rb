# frozen_string_literal: true

class ShiftsController < ApplicationController
  # @route GET /shifts/:id (shift)
  def show
    shift = Shift.includes(
      :service_type,
      :shift_note,
      :occurrence_approvals,
      employee: :person,
      support_contact: :person,
      timesheet: :pay_period,
      calendar_event: { clients: :person },
    ).find(params.expect(:id))

    authorize shift

    if shift.shift_note&.persisted? && shift.employee_id != current_user.person&.employee&.id
      SensitiveAccessEvent.record!(
        user: current_user,
        action: "shift_note_show",
        record: shift.shift_note,
        request: request,
      )
    end

    render inertia: "Shifts/Show", props: Shifts::ShowPayload.new(shift, user: current_user).call
  end
end
