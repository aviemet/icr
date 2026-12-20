class Mar::MonthBoard
  def self.parse_month(value, zone: Mar.time_zone)
    Date.strptime(value.to_s, "%Y-%m").beginning_of_month
  rescue Date::Error, TypeError
    zone.today.beginning_of_month
  end

  def initialize(client:, month:, zone: Mar.time_zone)
    @client = client
    @month = month.beginning_of_month
    @zone = zone
  end

  attr_reader :client, :month

  def range
    start = zone.local(month.year, month.month, 1)
    start...(start + 1.month)
  end

  def days
    (month..month.end_of_month).to_a
  end

  def doses
    @doses ||= client.mar_doses.where(due_at: range).includes_board.ordered.to_a
  end

  def prn_administrations
    @prn_administrations ||= client.mar_administrations.prn.where(occurred_at: range).includes_board.ordered.to_a
  end

  def prescriptions
    @prescriptions ||= begin
      ids = (doses.map(&:prescription_id) + prn_administrations.map(&:prescription_id)).uniq
      Prescription.where(id: ids).includes(:medication, :dosage).index_by(&:id)
    end
  end

  def rows
    doses.group_by { |dose| [dose.prescription_id, clock_key(dose.due_at)] }
      .sort_by { |(prescription_id, clock), _| [prescriptions[prescription_id]&.medication&.name.to_s, clock] }
      .map { |(prescription_id, clock), row_doses|
        {
          key: "#{prescription_id}:#{clock}",
          prescription_id:,
          clock:,
          cells: row_doses.to_h { |dose| [day_key(dose.due_at), dose.id] },
        }
      }
  end

  def day_key(time)
    time.in_time_zone(zone).to_date.iso8601
  end

  def payload
    {
      month: month.strftime("%Y-%m"),
      days: days.map(&:iso8601),
      prescriptions: prescriptions.values.map { |prescription| prescription_summary(prescription) },
      rows:,
      doses: doses.map { |dose| dose.render(:board) },
      prn_administrations: prn_administrations.map { |administration| administration.render(:persisted) },
    }
  end

  private

  attr_reader :zone

  def clock_key(time)
    time.in_time_zone(zone).strftime("%H:%M")
  end

  def prescription_summary(prescription)
    dosage = prescription.dosage
    {
      id: prescription.id,
      medication_name: prescription.medication&.name,
      generic_name: prescription.medication&.generic_name,
      dose_label: [dosage&.amount&.to_s&.sub(/\.0\z/, ""), dosage&.amount_unit].compact.join(" "),
      route: dosage&.administration_method,
      administration_mode: prescription.administration_mode,
      controlled: prescription.controlled?,
      prn: prescription.prn?,
    }
  end
end
