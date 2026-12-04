# frozen_string_literal: true

require "rails_helper"

RSpec.describe Reports::Resources::PeopleBase do
  let(:admin) { create(:user, :admin) }

  describe Reports::Resources::HealthClearanceExpiration do
    let!(:expired) { create(:employee_clearance, expires_on: Date.current - 5.days) }
    let!(:expiring) { create(:employee_clearance, expires_on: Date.current + 10.days) }

    before { create(:employee_clearance, expires_on: Date.current + 90.days) }

    it "includes expired and expiring clearances inside the window" do
      rows = described_class.records(admin, described_class.cast_filters("within_days" => "30"))

      expect(rows).to eq([expired, expiring])
      expect(rows.map { |row| described_class.extract_column(row, "status") }).to eq(["Expired", "Expiring soon"])
    end

    it "drops expired clearances when include_expired is off" do
      rows = described_class.records(
        admin,
        described_class.cast_filters("within_days" => "30", "include_expired" => "false"),
      )

      expect(rows).to eq([expiring])
    end
  end

  describe Reports::Resources::HiresAndSeparations do
    it "lists hires and separations that fall inside the range" do
      hired = create(:employee, :employed)
      hired.update!(active_at: Date.new(2024, 3, 10))
      separated = create(:employee, :terminated, termination_date: Time.zone.local(2024, 3, 20, 12))
      separated.update!(active_at: Date.new(2020, 1, 1))
      outside = create(:employee, :employed)
      outside.update!(active_at: Date.new(2024, 5, 1))
      filters = described_class.cast_filters("date_range" => { "start" => "2024-03-01", "end" => "2024-03-31" })

      rows = described_class.records(admin, filters)

      expect(rows.map { |row| [row.employee.id, row.event] }).to eq([[hired.id, "Hire"], [separated.id, "Separation"]])
    end
  end

  describe Reports::Resources::EmployeeRoster do
    it "lists the workforce matching the status filter and leaves out applicants" do
      employed = create(:employee, :employed)
      create(:employee, :terminated)
      create(:employee)

      rows = described_class.records(admin, described_class.cast_filters({}))

      expect(rows).to eq([employed])
    end
  end
end
