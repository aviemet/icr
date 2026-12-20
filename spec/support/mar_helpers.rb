module MarSpecHelpers
  MAR_PASSWORD = "Medication-Pass-1".freeze

  def mar_staff(title: "Attendant")
    job_title = Employee::JobTitle.find_by!(name: title)
    employee = create(:employee, :employed, employment_job_title: job_title)
    user = create(:user, person: employee.person, password: MAR_PASSWORD)
    [user, employee]
  end

  def attend!(employee, client)
    ClientsAttendant.find_or_create_by!(client:, attendant: employee) { |assignment| assignment.starts_at = 1.year.ago }
  end

  def manage!(employee, client)
    create(:clients_manager, manager: employee, client:, starts_at: 1.year.ago)
  end

  def scheduled_prescription(client:, times: ["08:00"], starts_on: Date.current - 30, **attributes)
    prescription = create(
      :prescription,
      client:,
      starts_at: starts_on,
      dosage: create(:dosage, freq_period: :day, administration_method: :oral, amount: 10, amount_unit: :mg),
      **attributes,
    )
    create(:mar_schedule, prescription:, times_of_day: times, starts_on:)
    prescription
  end

  def prn_prescription(client:, **attributes)
    create(
      :prescription,
      client:,
      starts_at: Date.current - 30,
      dosage: create(:dosage, freq_period: :as_needed, administration_method: :oral, amount: 5, amount_unit: :mg),
      prn_indication: "Pain above 5",
      **attributes,
    )
  end

  def fresh_step_up(user)
    Auth::StepUp.new(user:, session: { Auth::StepUp::SESSION_KEY => Time.current.to_i }, request: nil)
  end

  def stale_step_up(user)
    Auth::StepUp.new(user:, session: {}, request: nil)
  end
end

RSpec.configure do |config|
  config.include MarSpecHelpers
end
