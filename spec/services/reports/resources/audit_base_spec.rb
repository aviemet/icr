# frozen_string_literal: true

require "rails_helper"

RSpec.describe Reports::Resources::AuditBase do
  let(:admin) { create(:user, :admin) }

  it "limits every audit report to site admins" do
    employee = create(:employee, :employed)
    job_title = create(:job_title)
    job_title.add_role(:index, Employee)
    employee.assign_job_title(job_title)
    staff = create(:user, person: employee.person)
    audit_reports = Reports::Catalog::RESOURCES.values.select { |resource| resource.category == "audit" }

    expect(audit_reports).to all(satisfy { |resource| resource.authorized?(admin) })
    expect(audit_reports).to all(satisfy { |resource| !resource.authorized?(staff) })
  end

  describe Reports::Resources::SensitiveAccessLog do
    it "labels each event with the accessed record's name" do
      client = create(:client)
      SensitiveAccessEvent.record!(user: admin, action: :client_show, record: client, request: nil)

      rows = described_class.records(admin, described_class.cast_filters({}))

      expect(rows.map(&:record_label)).to eq([client.name])
    end
  end
end
