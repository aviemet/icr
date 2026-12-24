# frozen_string_literal: true

class Shifts::ShowPayload
  def initialize(shift, user:)
    @shift = shift
    @user = user
  end

  def call
    {
      shift: shift_props,
      shift_notes: notes_payload.call,
      notes_allowed: shift.service_type&.allows_shift_notes? == true,
      incidents: incidents_payload,
      hospital_visits: hospital_visits_payload,
      overlapping_events: overlapping_events_payload,
      medication_activity: medication_activity_payload,
    }
  end

  delegate :viewed_notes, to: :notes_payload

  private

  attr_reader :shift, :user

  def notes_payload
    @notes_payload ||= Shifts::NotesPayload.new(shift, user: user)
  end

  def calendar_event
    shift.calendar_event
  end

  def clients
    @clients ||= Array(calendar_event&.clients)
  end

  def client_ids
    @client_ids ||= clients.map(&:id)
  end

  def shift_props
    pay_period = shift.timesheet&.pay_period
    {
      id: shift.id,
      starts_at: calendar_event&.starts_at&.iso8601,
      ends_at: calendar_event&.ends_at&.iso8601,
      duration_hours: shift.duration_hours.round(2),
      service_type_name: shift.service_type&.name,
      employee_name: shift.employee&.name,
      employee_slug: shift.employee&.slug,
      support_contact_name: shift.support_contact&.name,
      clients: clients.map { |client| { id: client.id, name: client.name, slug: client.slug } },
      pay_period_slug: pay_period&.slug,
      pay_period_starts_at: pay_period&.starts_at&.iso8601,
      pay_period_ends_at: pay_period&.ends_at&.iso8601,
      pay_period_access: pay_period_access_for(pay_period),
      approved: shift.facilitator_approved?,
      ihss: shift.ihss,
      mileage: shift.mileage&.to_f,
    }
  end

  def pay_period_access_for(pay_period)
    return nil if pay_period.blank?
    return "period" if Pundit.policy!(user, pay_period).show?

    if shift.employee.present?
      timesheet = shift.timesheet || Timesheet.new(employee_id: shift.employee_id)
      return "employee_review" if Pundit.policy!(user, timesheet).show?
    end

    nil
  end

  def incidents_payload
    return [] if client_ids.empty? || shift.start_time.blank? || shift.end_time.blank?

    Pundit.policy_scope!(user, IncidentReport)
      .where(client_id: client_ids, occurred_at: shift.start_time..shift.end_time)
      .includes(:category, client: :person)
      .order(occurred_at: :asc)
      .map do |incident|
        {
          id: incident.id,
          category_name: incident.category&.name,
          client_name: incident.client&.name,
          occurred_at: incident.occurred_at&.iso8601,
          location: incident.location,
        }
      end
  end

  def hospital_visits_payload
    return [] if client_ids.empty? || shift.start_time.blank? || shift.end_time.blank?

    authorized_client_ids = Pundit.policy_scope!(user, Client).where(id: client_ids).pluck(:id)
    return [] if authorized_client_ids.empty?

    Client::HospitalVisit
      .where(client_id: authorized_client_ids)
      .where("admitted_at <= ? AND (discharged_at IS NULL OR discharged_at >= ?)", shift.end_time, shift.start_time)
      .includes(client: :person)
      .order(admitted_at: :asc)
      .map do |visit|
        {
          id: visit.id,
          hospital_name: visit.hospital_name,
          reason: visit.reason,
          client_name: visit.client&.name,
          client_slug: visit.client&.slug,
          admitted_at: visit.admitted_at&.iso8601,
          discharged_at: visit.discharged_at&.iso8601,
        }
      end
  end

  def medication_activity_payload
    return unless Flipper.enabled?(:medication_administration, user)
    return if client_ids.empty? || shift.start_time.blank? || shift.end_time.blank?

    access = Mar::Access.new(user)
    visible_client_ids = clients.select { |client| access.view?(client) }.map(&:id)
    return if visible_client_ids.empty?

    window = shift.start_time..shift.end_time
    administrations = Mar::Administration.where(client_id: visible_client_ids, occurred_at: window)
      .or(Mar::Administration.where(client_id: visible_client_ids, shift_id: shift.id))
      .includes_board.includes(client: :person)
      .ordered
      .to_a
    counts = Mar::Count.where(client_id: visible_client_ids, occurred_at: window)
      .or(Mar::Count.where(client_id: visible_client_ids, shift_id: shift.id))
      .includes(lines: { prescription: :medication }, counted_by: :person, witness: :person)
      .ordered
      .to_a

    {
      administrations: administrations.map { |administration|
        {
          id: administration.id,
          client_name: administration.client.name,
          client_slug: administration.client.slug,
          medication_name: administration.prescription.medication&.name,
          prn: administration.prn?,
          administration: administration.render(:persisted),
        }
      },
      counts: counts.map { |count| count.render(:persisted) },
      medication_names: counts.flat_map(&:lines).to_h { |line| [line.prescription_id, line.prescription.medication&.name] },
    }
  end

  def overlapping_events_payload
    return [] if client_ids.empty? || shift.start_time.blank? || shift.end_time.blank?

    Pundit.policy_scope!(user, Calendar::Event)
      .joins(:clients)
      .where.missing(:shift)
      .where(clients: { id: client_ids })
      .where.not(id: calendar_event.id)
      .where("calendar_events.starts_at < ? AND calendar_events.ends_at > ?", shift.end_time, shift.start_time)
      .includes(:category)
      .distinct
      .order("calendar_events.starts_at ASC")
      .map do |event|
        {
          id: event.id,
          name: event.name,
          category_name: event.category&.name,
          starts_at: event.starts_at&.iso8601,
          ends_at: event.ends_at&.iso8601,
          all_day: event.all_day,
        }
      end
  end
end
