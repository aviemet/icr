# frozen_string_literal: true

class ShiftsController < ApplicationController
  # @route GET /shifts/:id (shift)
  def show
    shift = Shift.includes(
      :service_type,
      :shift_notes,
      :occurrence_approvals,
      employee: :person,
      support_contact: :person,
      timesheet: :pay_period,
      calendar_event: { clients: :person },
    ).find(params.expect(:id))

    authorize shift

    payload = Shifts::ShowPayload.new(shift, user: current_user)
    props = payload.call

    if shift.employee_id != current_user.person&.employee&.id
      payload.viewed_notes.each do |note|
        SensitiveAccessEvent.record!(
          user: current_user,
          action: "shift_note_show",
          record: note,
          request: request,
        )
      end
    end

    render inertia: "Shifts/Show", props: props
  end
end
