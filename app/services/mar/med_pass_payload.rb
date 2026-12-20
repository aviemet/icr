class Mar::MedPassPayload
  def initialize(user:, requested_slug:, step_up:, now: Time.current)
    @user = user
    @requested_slug = requested_slug
    @step_up = step_up
    @now = now
    @access = Mar::Access.new(user)
  end

  def call
    {
      clients: client_rows,
      client: selected_client && client_header(selected_client),
      prescriptions: prescriptions.map { |prescription| prescription_row(prescription) },
      doses: doses.map { |dose| dose.render(:board) },
      prn_administrations: prn_administrations.map { |administration| administration.render(:persisted) },
      countable_prescription_ids: countable_ids,
      recent_counts: recent_counts.map { |count| count.render(:persisted) },
      witness_options: Mar::WitnessOptions.call(exclude: access.employee).render(:member),
      gate: gate_payload,
      step_up: step_up.payload,
      settings: {
        witness_controlled_administration: Setting.mar_witness_controlled_administration,
        void_grace_minutes: Setting.mar_void_grace_minutes.to_i,
        late_entry_limit_hours: Setting.mar_late_entry_limit_hours.to_i,
      },
      current_employee_id: access.employee&.id,
      now: now.iso8601,
    }
  end

  def selected_client
    return @selected_client if defined?(@selected_client)

    @selected_client = available_clients.find { |client| client.slug == requested_slug } ||
      requested_viewable_client ||
      available_clients.first
  end

  private

  attr_reader :user, :requested_slug, :step_up, :now, :access

  def on_shift_ids
    @on_shift_ids ||= if access.employee
                        Clients::OnShift.clients_for_employee(access.employee, at: now).pluck(:id).to_set
                      else
                        Set.new
                      end
  end

  def available_clients
    @available_clients ||= begin
      relation = if access.employee
                   Client.where(id: on_shift_ids.to_a)
                     .or(Client.where(id: ClientsAttendant.current.attendants.where(attendant_id: access.employee.id).select(:client_id)))
                     .or(Client.where(id: ClientsManager.current.where(manager_id: access.employee.id).select(:client_id)))
                 else
                   Client.none
                 end
      relation.includes(:person).to_a.sort_by { |client| [on_shift_ids.include?(client.id) ? 0 : 1, client.name.to_s] }
    end
  end

  def requested_viewable_client
    return if requested_slug.blank? || !access.agency_wide?

    Client.find_by(slug: requested_slug)
  end

  def client_rows
    rows = available_clients
    rows += [selected_client] if selected_client && rows.exclude?(selected_client)
    rows.map { |client|
      { id: client.id, slug: client.slug, name: client.name, on_shift: on_shift_ids.include?(client.id) }
    }
  end

  def client_header(client)
    allergies = client.allergies.select(&:active?).sort_by { |allergy| -Client::Allergy.severities.fetch(allergy.severity, 0) }
    {
      id: client.id,
      slug: client.slug,
      name: client.name,
      dob: client.person&.dob,
      portrait_url: client.portrait.attached? ? Rails.application.routes.url_helpers.rails_blob_path(client.portrait, only_path: true) : nil,
      allergies: allergies.map { |allergy|
        { id: allergy.id, name: allergy.name, severity: allergy.severity, reaction: allergy.reaction }
      },
    }
  end

  def prescriptions
    return [] if selected_client.nil?
    return @prescriptions if @prescriptions

    referenced_ids = (doses.map(&:prescription_id) + prn_administrations.map(&:prescription_id)).uniq
    @prescriptions = selected_client.prescriptions
      .active_on(today)
      .where(discontinued_at: nil)
      .or(selected_client.prescriptions.where(id: referenced_ids))
      .includes(:medication, :dosage, :mar_schedules, :pharmacy)
      .order(:created_at)
      .to_a
  end

  def prescription_row(prescription)
    guard = Mar::PrnGuard.new(prescription)
    {
      id: prescription.id,
      medication_name: prescription.medication&.name,
      generic_name: prescription.medication&.generic_name,
      amount: prescription.dosage&.amount&.to_f,
      amount_unit: prescription.dosage&.amount_unit,
      route: prescription.dosage&.administration_method,
      administration_mode: prescription.administration_mode,
      controlled: prescription.controlled?,
      controlled_schedule: prescription.controlled_schedule,
      prn: prescription.prn?,
      active: prescription.active_on?(today) && !prescription.discontinued?,
      prn_indication: prescription.prn_indication,
      prn_min_interval_minutes: prescription.prn_min_interval_minutes,
      prn_max_doses_per_day: prescription.prn_max_doses_per_day,
      prn_next_allowed_at: prescription.prn? ? guard.next_allowed_at&.iso8601 : nil,
      prn_given_today: prescription.prn? ? guard.given_on(today) : 0,
      instructions: prescription.instructions,
      track_inventory: prescription.track_inventory?,
      units_per_dose: prescription.units_per_dose.to_f,
      on_hand: prescription.track_inventory? ? prescription.on_hand.to_f : nil,
    }
  end

  def today
    now.in_time_zone(Mar.time_zone).to_date
  end

  def day_range
    start = Mar.time_zone.local(today.year, today.month, today.day)
    start...(start + 1.day)
  end

  def doses
    return [] if selected_client.nil?

    late_floor = Setting.mar_late_entry_limit_hours.to_i.hours.ago
    @doses ||= Mar::Dose.where(client_id: selected_client.id)
      .where(due_at: day_range)
      .or(Mar::Dose.where(client_id: selected_client.id, status: :pending, window_ends_at: late_floor...now))
      .or(Mar::Dose.where(client_id: selected_client.id, status: :missed, reviewed_at: nil, window_ends_at: late_floor...now))
      .includes_board
      .ordered
      .to_a
  end

  def prn_administrations
    return [] if selected_client.nil?

    @prn_administrations ||= Mar::Administration.prn
      .where(client_id: selected_client.id)
      .where(occurred_at: day_range)
      .or(Mar::Administration.prn.where(client_id: selected_client.id).awaiting_prn_follow_up_at(now + 1.day))
      .includes_board
      .order(occurred_at: :desc)
      .to_a
  end

  def countable_ids
    return [] if selected_client.nil?

    Mar::RecordCount.countable_prescriptions(selected_client).pluck(:id)
  end

  def recent_counts
    return [] if selected_client.nil?

    selected_client.mar_counts.ordered.includes(:lines, counted_by: :person, witness: :person).limit(3)
  end

  def gate_payload
    return { allowed: false, message: nil, off_shift: false } if selected_client.nil?

    gate = Mar::RecordingGate.call(user:, client: selected_client, at: now)
    {
      allowed: gate.allowed?,
      message: gate.error_key ? I18n.t("medications.gate.#{gate.error_key}") : nil,
      off_shift: gate.off_shift || false,
    }
  end
end
