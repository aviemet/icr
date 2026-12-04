# frozen_string_literal: true

require "rails_helper"

RSpec.describe Reports::Resources::ClientsBase do
  let(:admin) { create(:user, :admin) }

  def attendant_user_for(client)
    employee = create(:employee, :employed)
    employee.assign_job_title(create(:job_title))
    create(:clients_attendant, client: client, attendant: employee, starts_at: 1.day.ago)
    create(:user, person: employee.person)
  end

  it "flags every client report as PHI" do
    resources = Reports::Catalog::RESOURCES.values.select { |resource| resource.category == "clients" }

    expect(resources).to all(satisfy(&:phi?))
  end

  describe Reports::Resources::ClientRoster do
    it "limits rows to clients the requester can see" do
      assigned = create(:client)
      create(:client)

      rows = described_class.records(attendant_user_for(assigned), described_class.cast_filters({}))

      expect(rows).to eq([assigned])
    end
  end

  describe Reports::Resources::CaseloadCoverage do
    it "flags clients whose current staff has no backup" do
      covered = create(:client)
      uncovered = create(:client)
      create(:clients_attendant, client: covered, attendant: create(:employee, :employed), starts_at: 1.day.ago)
      create(:clients_attendant, client: covered, attendant: create(:employee, :employed), role: :backup, starts_at: 1.day.ago)
      create(:clients_attendant, client: uncovered, attendant: create(:employee, :employed), starts_at: 1.day.ago)

      rows = described_class.records(admin, described_class.cast_filters("needs_backup_only" => "true"))

      expect(rows.map(&:client)).to eq([uncovered])
      expect(rows.first.attendants.size).to eq(1)
    end
  end

  describe Reports::Resources::IppReviewDue do
    it "includes overdue and upcoming reviews inside the window" do
      overdue = create(:client, ipp_review_on: Date.current - 3.days)
      upcoming = create(:client, ipp_review_on: Date.current + 20.days)
      create(:client, ipp_review_on: Date.current + 200.days)

      rows = described_class.records(admin, described_class.cast_filters({}))

      expect(rows).to eq([overdue, upcoming])
      expect(rows.map { |client| described_class.extract_column(client, "status") }).to eq(["Overdue", "Due soon"])
    end
  end
end
