require "rails_helper"

RSpec.describe PayPeriod, type: :model do
  let(:user) { create(:user) }
  let(:pay_period) { create(:pay_period, finalized_at: nil) }

  describe "#finalize!" do
    it "stamps the period and snapshots the finalized summary" do
      pay_period.calculate!(user)
      pay_period.finalize!(user)

      expect(pay_period.reload).to be_finalized
      expect(pay_period).to be_finalized
      expect(pay_period.status).to eq("finalized")
      expect(pay_period.config_snapshot).to include("finalized_summary", "payroll_period_type")
    end

    it "freezes service type rules so later flag changes leave the snapshot alone" do
      service_type = create(:service_type, name: "Respite", billable: true, payable: true)
      pay_period.calculate!(user)
      pay_period.finalize!(user)

      service_type.update!(name: "Respite Care", billable: false, payable: false)

      expect(pay_period.reload.service_type_rules.fetch(service_type.id)).to eq(
        "name" => "Respite", "billable" => true, "payable" => true,
      )
    end

    it "refuses to finalize before calculate" do
      expect { pay_period.finalize!(user) }.to raise_error(ActiveRecord::RecordInvalid, /must be calculated/)
      expect(pay_period.reload).not_to be_finalized
    end

    it "refuses to finalize twice and keeps the first finalized_at" do
      pay_period.calculate!(user)
      pay_period.finalize!(user)
      stamped_at = pay_period.reload.finalized_at

      expect { pay_period.finalize!(user) }.to raise_error(ActiveRecord::RecordInvalid, /already finalized/)
      expect(pay_period.reload.finalized_at).to eq(stamped_at)
    end
  end

  describe "#calculate!" do
    it "freezes summary and employee hours into config_snapshot" do
      pay_period.calculate!(user)

      expect(pay_period.reload).to be_calculated
      expect(pay_period.config_snapshot).to include(
        "calculated_summary",
        "calculated_employee_hours",
        "calculated_at",
        "calculated_by_id",
      )
    end

    it "runs the hours engine once and derives summary totals from that hash" do
      employee = create(:employee)
      timesheet = create(:timesheet, pay_period: pay_period, employee: employee)
      create(
        :shift,
        employee: employee,
        timesheet: timesheet,
        calendar_event: create(
          :calendar_event,
          starts_at: pay_period.starts_at + 1.day + 9.hours,
          ends_at: pay_period.starts_at + 1.day + 17.hours,
        ),
      )

      allow(Payroll::EmployeePeriodHours).to receive(:call).and_call_original

      pay_period.calculate!(user)

      expect(Payroll::EmployeePeriodHours).to have_received(:call).once
      hours = pay_period.reload.calculated_employee_hours
      summary = pay_period.calculated_summary.deep_symbolize_keys
      expect(summary[:regular_hours]).to eq(hours.values.sum { |row| row["regular_hours"].to_f }.round(2))
    end
  end

  describe "#invalidate_calculation!" do
    it "returns a calculated period to open and clears calculated snapshot keys" do
      pay_period.calculate!(user)

      pay_period.invalidate_calculation!

      expect(pay_period.reload).to be_open
      expect(pay_period.config_snapshot).not_to include("calculated_summary")
      expect(pay_period).to be_calculation_invalidated
      expect(pay_period.config_snapshot).to include("calculation_invalidated_at")
    end
  end

  describe "#record_export!" do
    it "refuses to export an open period" do
      expect { pay_period.record_export!(user) }.to raise_error(ActiveRecord::RecordInvalid, /must be finalized/)
      expect(pay_period.versions.where(event: "export")).to be_empty
    end

    it "records the exporting user on a finalized period" do
      pay_period.calculate!(user)
      pay_period.finalize!(user)

      pay_period.record_export!(user)

      expect(pay_period.versions.where(event: "export").pluck(:whodunnit)).to eq([user.id.to_s])
    end
  end

  describe "#record_adjustment!" do
    it "refuses adjustments on an open period" do
      expect {
        pay_period.record_adjustment!(user: user, reason: "typo", change_set: {})
      }.to raise_error(ActiveRecord::RecordInvalid, /must be finalized/)
      expect(pay_period.adjustments).to be_empty
    end
  end

  describe "#reattach_out_of_range_shifts!" do
    it "moves a shift whose date left the period into the period that contains it" do
      Setting.payroll_period_type = Setting::PAY_PERIOD_TYPES[:weekly]
      Setting.payroll_period_day = "monday"
      employee = create(:employee, :employed)
      first_period = described_class.for_period_dates(Date.new(2024, 3, 11), Date.new(2024, 3, 17))
      timesheet = create(:timesheet, pay_period: first_period, employee: employee)
      event = create(:calendar_event, starts_at: Time.zone.local(2024, 3, 12, 9), ends_at: Time.zone.local(2024, 3, 12, 17))
      shift = create(:shift, employee: employee, timesheet: timesheet, calendar_event: event)
      event.update_columns(starts_at: Time.zone.local(2024, 3, 19, 9), ends_at: Time.zone.local(2024, 3, 19, 17)) # rubocop:disable Rails/SkipsModelValidations

      first_period.reattach_out_of_range_shifts!

      expect(shift.reload.timesheet.pay_period.starts_at.to_date).to eq(Date.new(2024, 3, 18))
    end

    it "leaves shifts that are still inside the period" do
      Setting.payroll_period_type = Setting::PAY_PERIOD_TYPES[:weekly]
      Setting.payroll_period_day = "monday"
      employee = create(:employee, :employed)
      period = described_class.for_period_dates(Date.new(2024, 3, 11), Date.new(2024, 3, 17))
      timesheet = create(:timesheet, pay_period: period, employee: employee)
      event = create(:calendar_event, starts_at: Time.zone.local(2024, 3, 12, 9), ends_at: Time.zone.local(2024, 3, 12, 17))
      shift = create(:shift, employee: employee, timesheet: timesheet, calendar_event: event)

      period.reattach_out_of_range_shifts!

      expect(shift.reload.timesheet).to eq(timesheet)
    end
  end
end
