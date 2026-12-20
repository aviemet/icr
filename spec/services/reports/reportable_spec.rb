# frozen_string_literal: true

require "rails_helper"

RSpec.describe Reports::Reportable do
  def build_attendant_with_coworker
    attendant = create(:employee, :employed)
    attendant_user = create(:user, person: attendant.person)
    coworker = create(:employee, :employed)
    create(:employees_manager, manager: attendant, employee: coworker, starts_at: 1.day.ago)
    [attendant, attendant_user, coworker]
  end

  def shift_for(employee, client, starts_at)
    event = create(:calendar_event, starts_at: starts_at, ends_at: starts_at + 4.hours)
    event.event_participants.create!(participant: client)
    create(:shift, employee: employee, calendar_event: event)
  end

  describe Reports::Resources::ShiftDetailLog do
    it "returns only the attendant's shifts and leaves out a coworker's shift on a shared client" do
      attendant, attendant_user, coworker = build_attendant_with_coworker
      client = create(:client)
      create(:clients_attendant, client: client, attendant: attendant, starts_at: 1.year.ago)
      own_shift = shift_for(attendant, client, Time.zone.local(2024, 3, 12, 9))
      coworker_shift = shift_for(coworker, client, Time.zone.local(2024, 3, 13, 9))
      filters = described_class.cast_filters("date_range" => { "start" => "2024-03-01", "end" => "2024-03-31" })

      own_rows = described_class.records(attendant_user, filters)
      admin_rows = described_class.records(create(:user, :admin), filters)

      expect(described_class.own_scope?(attendant_user)).to be(true)
      expect(own_rows.map(&:shift_id)).to eq([own_shift.id])
      expect(admin_rows.map(&:shift_id)).to include(own_shift.id, coworker_shift.id)
    end
  end

  describe Reports::Resources::HealthClearanceExpiration do
    it "returns only the attendant's clearances even when they manage a coworker" do
      attendant, attendant_user, coworker = build_attendant_with_coworker
      own_clearance = create(:employee_clearance, employee: attendant, expires_on: Date.current + 5.days)
      create(:employee_clearance, employee: coworker, expires_on: Date.current + 5.days)

      rows = described_class.records(attendant_user, described_class.cast_filters("within_days" => "30"))

      expect(rows).to eq([own_clearance])
    end
  end

  describe Reports::Resources::TimeOffRequests do
    it "returns only the attendant's requests" do
      attendant, attendant_user, coworker = build_attendant_with_coworker
      own_request = create(:time_off_request, employee: attendant)
      create(:time_off_request, employee: coworker)
      range_start = own_request.starts_at.to_date.beginning_of_month
      filters = described_class.cast_filters(
        "date_range" => { "start" => range_start.iso8601, "end" => range_start.end_of_month.next_month.iso8601 },
      )

      rows = described_class.records(attendant_user, filters)

      expect(rows).to eq([own_request])
    end
  end

  describe "runnable_by?" do
    it "opens self-service reports to an attendant and keeps the full catalog closed" do
      _attendant, attendant_user, _coworker = build_attendant_with_coworker

      expect(Reports::Resources::ShiftDetailLog.runnable_by?(attendant_user)).to be(true)
      expect(Reports::Resources::TrainingCompletion.runnable_by?(attendant_user)).to be(true)
      expect(Reports::Resources::EmployeeRoster.runnable_by?(attendant_user)).to be(false)
      expect(Reports::Resources::ApplicantPipeline.runnable_by?(attendant_user)).to be(false)
      expect(Reports::Resources::TimesheetApprovalStatus.runnable_by?(attendant_user)).to be(false)
    end

    it "denies self-service to a user without an active employee" do
      client_user = create(:user, person: create(:client).person)

      expect(Reports::Resources::ShiftDetailLog.runnable_by?(client_user)).to be(false)
    end
  end
end
