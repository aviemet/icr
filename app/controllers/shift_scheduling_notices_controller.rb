# frozen_string_literal: true

class ShiftSchedulingNoticesController < ApplicationController
  expose :shift_scheduling_notice, model: ShiftSchedulingNotice

  # @route GET /shift_scheduling_notices/:id/acknowledge (acknowledge_shift_scheduling_notice)
  # @route POST /shift_scheduling_notices/:id/acknowledge (acknowledge_shift_scheduling_notice)
  def acknowledge
    authorize shift_scheduling_notice, :acknowledge?

    shift_scheduling_notice.acknowledge!(current_user)
    redirect_to review_target, notice: t("shifts.scheduling_notices.acknowledged")
  end

  private

  def review_target
    shift = shift_scheduling_notice.shift
    client = shift.calendar_event&.clients&.first
    return schedule_client_path(client) if client.present?

    employee = shift.employee
    return schedule_employee_path(employee) if employee.present?

    root_path
  end
end
