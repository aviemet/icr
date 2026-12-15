# frozen_string_literal: true

require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "PayPeriods IHSS assignments", type: :request do
  login_user(:admin)

  def period_with_pair
    employee = create(:employee, :employed)
    client = create(:client, ihss_authorized_hours: 40)
    pay_period = create(
      :pay_period,
      starts_at: Time.zone.local(2024, 3, 11).beginning_of_day,
      ends_at: Time.zone.local(2024, 3, 24).end_of_day,
      finalized_at: nil,
    )
    timesheet = create(:timesheet, pay_period: pay_period, employee: employee)
    event = create(
      :calendar_event,
      starts_at: Time.zone.local(2024, 3, 12, 9, 0, 0),
      ends_at: Time.zone.local(2024, 3, 12, 17, 0, 0),
    )
    event.event_participants.create!(participant: client)
    create(:shift, employee: employee, timesheet: timesheet, calendar_event: event)
    [pay_period, employee, client]
  end

  describe "GET /payroll/periods/:slug/ihss" do
    it "renders the client overview when mode is period" do
      Setting.ihss_assignment_mode = "period"
      pay_period, _employee, client = period_with_pair

      get ihss_period_path(pay_period)

      expect(response).to be_successful
      expect_inertia.to render_component "PayPeriods/Ihss"
      summary = inertia.props[:client_summaries].first
      expect(summary[:client_id]).to eq(client.id.to_s)
      expect(summary[:client_slug]).to eq(client.slug)
      expect(summary[:attendant_count]).to eq(1)
      expect(summary[:worked_hours]).to eq(8.0)
      expect(summary[:can_edit]).to be(true)
    end

    it "redirects when mode is shift" do
      Setting.ihss_assignment_mode = "shift"
      pay_period, = period_with_pair

      get ihss_period_path(pay_period)

      expect(response).to redirect_to(period_path(pay_period))
    end
  end

  describe "GET /payroll/periods/:slug/ihss/clients/:client_slug" do
    it "renders attendant rows for one client" do
      Setting.ihss_assignment_mode = "period"
      Setting.ihss_overnight_service_type_slugs = []
      pay_period, employee, client = period_with_pair

      get ihss_client_period_path(pay_period, client)

      expect(response).to be_successful
      expect_inertia.to render_component "PayPeriods/IhssClient"
      row = inertia.props[:assignment_rows].first
      expect(row[:employee_id]).to eq(employee.id.to_s)
      expect(row[:client_id]).to eq(client.id.to_s)
      expect(row[:worked_hours]).to eq(8.0)
      expect(row[:suggested_hours]).to eq(8.0)
      expect(inertia.props[:period_client][:slug]).to eq(client.slug)
      expect(inertia.props[:weeks_factor]).to eq((31 / 7.0).round(2))
      expect(inertia.props[:period_weeks]).to eq((((Date.new(2024, 3, 24) - Date.new(2024, 3, 11)).to_i + 1) / 7.0).round(2))
      expect(inertia.props[:bucket_mode]).to eq("total")
    end

    it "loads assignment rows for the requested client only" do
      Setting.ihss_assignment_mode = "period"
      pay_period, employee, client = period_with_pair
      other_client = create(:client, ihss_authorized_hours: 40)
      other_employee = create(:employee, :employed)
      other_timesheet = create(:timesheet, pay_period: pay_period, employee: other_employee)
      other_event = create(
        :calendar_event,
        starts_at: Time.zone.local(2024, 3, 13, 9, 0, 0),
        ends_at: Time.zone.local(2024, 3, 13, 17, 0, 0),
      )
      other_event.event_participants.create!(participant: other_client)
      create(:shift, employee: other_employee, timesheet: other_timesheet, calendar_event: other_event)

      allow(Payroll::IhssPeriodAssignmentBoard).to receive(:call).and_call_original

      get ihss_client_period_path(pay_period, client)

      expect(response).to be_successful
      expect(Payroll::IhssPeriodAssignmentBoard).to have_received(:call).with(period: pay_period, client_id: client.id)
      expect(inertia.props[:assignment_rows].pluck(:client_id).uniq).to eq([client.id.to_s])
      expect(inertia.props[:assignment_rows].pluck(:employee_id)).to eq([employee.id.to_s])
      expect(inertia.props[:remaining_authorized]).to eq(
        Payroll::IhssPeriodAssignmentBoard.call(period: pay_period, client_id: client.id)[:remaining_authorized],
      )
    end
  end

  describe "POST /payroll/periods/:slug/ihss/clients/:client_slug/preview" do
    it "returns apply weekly hours from the board allocator" do
      Setting.ihss_assignment_mode = "period"
      pay_period, employee, client = period_with_pair
      weekly_hours = { employee.id.to_s => 3.0 }

      post ihss_client_preview_period_path(pay_period, client),
           params: { weeks: 2, weekly_hours: weekly_hours },
           as: :json

      expect(response).to be_successful
      expect(response.parsed_body["hours"]).to eq(
        Payroll::IhssPeriodAssignmentBoard.apply_weekly(
          period: pay_period,
          client_id: client.id,
          weekly_hours: weekly_hours,
          weeks: 2,
        ),
      )
    end
  end

  describe "PATCH /payroll/periods/:slug/ihss/clients/:client_slug" do
    it "saves one client's assignments without clearing another client" do
      Setting.ihss_assignment_mode = "period"
      pay_period, employee, client = period_with_pair
      other_employee = create(:employee, :employed)
      other_client = create(:client, ihss_authorized_hours: 40)
      other_timesheet = create(:timesheet, pay_period: pay_period, employee: other_employee)
      other_event = create(
        :calendar_event,
        starts_at: Time.zone.local(2024, 3, 13, 9, 0, 0),
        ends_at: Time.zone.local(2024, 3, 13, 17, 0, 0),
      )
      other_event.event_participants.create!(participant: other_client)
      create(:shift, employee: other_employee, timesheet: other_timesheet, calendar_event: other_event)
      create(
        :ihss_period_assignment,
        pay_period: pay_period,
        employee: other_employee,
        client: other_client,
        hours: 5,
      )

      patch ihss_client_period_path(pay_period, client), params: {
        assignments: [
          { employee_id: employee.id, client_id: client.id, hours: 6.5 },
        ],
      }

      expect(response).to redirect_to(ihss_client_period_path(pay_period, client))
      assignment = Payroll::IhssPeriodAssignment.find_by!(
        pay_period: pay_period,
        employee: employee,
        client: client,
      )
      expect(assignment.hours).to eq(6.5)
      expect(
        Payroll::IhssPeriodAssignment.find_by!(
          pay_period: pay_period,
          employee: other_employee,
          client: other_client,
        ).hours,
      ).to eq(5)
    end

    it "rejects updates when finalized" do
      Setting.ihss_assignment_mode = "period"
      pay_period, employee, client = period_with_pair
      pay_period.update!(finalized_at: Time.current)

      patch ihss_client_period_path(pay_period, client), params: {
        assignments: [
          { employee_id: employee.id, client_id: client.id, hours: 4 },
        ],
      }

      expect(response).to redirect_to(ihss_client_period_path(pay_period, client))
      expect(Payroll::IhssPeriodAssignment.where(pay_period: pay_period)).to be_empty
    end

    it "rejects assignments above worked hours" do
      Setting.ihss_assignment_mode = "period"
      pay_period, employee, client = period_with_pair

      patch ihss_client_period_path(pay_period, client), params: {
        assignments: [
          { employee_id: employee.id, client_id: client.id, hours: 12 },
        ],
      }

      expect(response).to redirect_to(ihss_client_period_path(pay_period, client))
      expect(flash[:alert][:message]).to include("exceeds hours worked")
      expect(Payroll::IhssPeriodAssignment.where(pay_period: pay_period)).to be_empty
    end
  end
end
