# frozen_string_literal: true

module EmployeeStatusTransitions
  extend ActiveSupport::Concern

  STATUS_EVENTS = %w[
    begin_employment
    accept_offer
    terminate
  ].freeze

  HIRING_EVENTS = %w[
    decline_application
    withdraw_application
    reject_offer
    reconsider
  ].freeze

  private

  def render_employee_status_desk(record)
    render inertia: "Employees/Status", props: {
      employee: -> { record.render(:show) },
      can_update: -> { true },
    }
  end

  def perform_employee_status_update(record)
    event = employee_status_params[:event].to_s

    if HIRING_EVENTS.include?(event)
      perform_hiring_event(record, event)
      return
    end

    unless STATUS_EVENTS.include?(event)
      redirect_to Employees::ShowPath.status_path(record),
        alert: t("templates.controllers.notices.status_updated", model: "Employee")
      return
    end

    if event == "terminate"
      Employee::Offboard.call(
        employee: record,
        attrs: employee_status_params.except(:event, :terminate_immediately),
        terminate_immediately: employee_status_params[:terminate_immediately],
      )
      redirect_to Employees::ShowPath.call(record),
        notice: t("templates.controllers.notices.status_updated", model: "Employee")
      return
    end

    unless record.aasm.may_fire_event?(event.to_sym)
      employment_errors = employment_gate_errors_for(record, event)
      redirect_to Employees::ShowPath.status_path(record), inertia: {
        errors: employment_errors.presence || { event: ["cannot transition"] },
      }
      return
    end

    record.assign_attributes(employee_status_params.except(:event, :terminate_immediately, :inactive_at_time))

    if record.public_send(:"#{event}!")
      redirect_to Employees::ShowPath.call(record),
        notice: t("templates.controllers.notices.status_updated", model: "Employee")
    else
      render inertia: "Employees/Status", props: {
        employee: record.render(:show),
        errors: record.errors,
      }
    end
  rescue ArgumentError => e
    redirect_to Employees::ShowPath.status_path(record), inertia: { errors: { base: [e.message] } }
  rescue AASM::InvalidTransition
    employment_errors = employment_gate_errors_for(record, event)
    redirect_to Employees::ShowPath.status_path(record), inertia: {
      errors: employment_errors.presence || { event: ["cannot transition"] },
    }
  end

  def perform_hiring_event(record, event)
    attrs = employee_status_params
    case event
    when "decline_application"
      Employee::ApplicationOutcomes::Record.call(
        employee: record,
        kind: :declined,
        reason: attrs[:ineligibility_reason],
        eligible_for_hire: attrs.key?(:eligible_for_hire) ? ActiveModel::Type::Boolean.new.cast(attrs[:eligible_for_hire]) : false,
        recorded_by: current_user,
      )
    when "withdraw_application"
      Employee::ApplicationOutcomes::Record.call(
        employee: record,
        kind: :withdrawn,
        reason: attrs[:ineligibility_reason],
        eligible_for_hire: attrs.key?(:eligible_for_hire) ? ActiveModel::Type::Boolean.new.cast(attrs[:eligible_for_hire]) : false,
        recorded_by: current_user,
      )
    when "reject_offer"
      Employee::Offers::Reject.call(
        employee: record,
        reason: attrs[:ineligibility_reason],
        eligible_for_hire: attrs.key?(:eligible_for_hire) ? ActiveModel::Type::Boolean.new.cast(attrs[:eligible_for_hire]) : false,
        recorded_by: current_user,
      )
    when "reconsider"
      if record.terminated?
        record.assign_attributes(
          eligible_for_hire: true,
          ineligibility_reason: nil,
        )
        record.reconsider!
      else
        Employee::ApplicationOutcomes::Reconsider.call(employee: record)
      end
    end

    redirect_to Employees::ShowPath.call(record),
      notice: t("templates.controllers.notices.status_updated", model: "Employee")
  rescue ArgumentError => e
    redirect_to Employees::ShowPath.status_path(record), inertia: { errors: { base: [e.message] } }
  rescue ActiveRecord::RecordInvalid => e
    redirect_to Employees::ShowPath.status_path(record), inertia: { errors: e.record.errors }
  end

  def employee_status_params
    params.expect(
      employee: [:event,
                 :active_at,
                 :inactive_at,
                 :inactive_at_time,
                 :terminate_immediately,
                 :termination_reason,
                 :ineligibility_reason,
                 :eligible_for_hire],
    )
  end

  def employment_gate_errors_for(record, event)
    return unless %w[begin_employment accept_offer].include?(event.to_s)

    gate = Requirement::EmploymentGate.call(record)
    return if gate.allowed?

    {
      base: [
        I18n.t(
          "requirements.gates.employment_blocked",
          names: gate.unmet_names.to_sentence,
        ),
      ],
    }
  end
end
