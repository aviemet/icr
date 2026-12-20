class Mar::MonitorDoses
  LEVELS = Mar::Dose::ESCALATION_LEVELS

  def self.call(now: Time.current)
    new(now:).call
  end

  def initialize(now:)
    @now = now
  end

  def call
    resolve_hospital_stays
    notify_due
    notify_overdue
    mark_missed
    escalate_to_on_call
    notify_prn_follow_ups
    notify_low_supply if now.min < 5
  end

  private

  attr_reader :now

  def missed_after
    Setting.mar_missed_after_minutes.to_i.minutes
  end

  def on_call_after
    Setting.mar_escalate_on_call_minutes.to_i.minutes
  end

  def resolve_hospital_stays
    Mar::Dose.pending.where(due_at: ..now).find_each do |dose|
      visit = Client::HospitalVisit
        .where(client_id: dose.client_id)
        .where(admitted_at: ..dose.due_at)
        .where("discharged_at IS NULL OR discharged_at >= ?", dose.due_at)
        .order(admitted_at: :desc)
        .first
      next if visit.nil?

      dose.update!(status: :client_away, hospital_visit: visit, resolved_at: now)
    end
  end

  def notify_due
    Mar::Dose.open_at(now).where(escalation_level: LEVELS[:none]).includes(:client, prescription: :medication)
      .find_each { |dose| Mar::Notify.due(dose) }
  end

  def notify_overdue
    Mar::Dose.overdue_at(now).where(escalation_level: LEVELS[:none]).includes(:client, prescription: :medication)
      .find_each do |dose|
        Mar::Notify.overdue(dose, :attendant)
        dose.update!(escalation_level: LEVELS[:attendant])
      end
  end

  def mark_missed
    Mar::Dose.pending.where(window_ends_at: ..(now - missed_after)).includes(:client, prescription: :medication)
      .find_each do |dose|
        dose.update!(status: :missed, resolved_at: now, escalation_level: LEVELS[:facilitators])
        Mar::Notify.missed(dose)
      end
  end

  def escalate_to_on_call
    Mar::Dose.needing_review
      .where(escalation_level: ...LEVELS[:on_call])
      .where(window_ends_at: ..(now - missed_after - on_call_after))
      .includes(:client, prescription: :medication)
      .find_each do |dose|
        next if facilitator_acknowledged?(dose)

        Mar::Notify.overdue(dose, :on_call)
        dose.update!(escalation_level: LEVELS[:on_call])
      end
  end

  def facilitator_acknowledged?(dose)
    Notification.where(subject: dose, kind: "mar_missed").where.not(acknowledged_at: nil).exists?
  end

  def notify_prn_follow_ups
    Mar::Administration.awaiting_prn_follow_up_at(now).includes(:client, prescription: :medication)
      .find_each { |administration| Mar::Notify.prn_follow_up(administration) }
  end

  def notify_low_supply
    Prescription.inventory_tracked.active.where(discontinued_at: nil)
      .includes(:client, :medication, :dosage, :mar_schedules)
      .find_each do |prescription|
        days = Mar::SupplyForecast.days_remaining(prescription)
        next if days.nil? || days >= Setting.mar_refill_threshold_days.to_i

        Mar::Notify.low_supply(prescription, days)
      end
  end
end
