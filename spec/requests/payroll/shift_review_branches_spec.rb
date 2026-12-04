# frozen_string_literal: true

require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "/payroll/shifts", type: :request do
  describe "review branches" do
    login_user(:admin)

    let(:employee) { create(:employee, :employed) }
    let(:pay_period) { create(:pay_period, finalized_at: nil, approved_at: nil) }
    let(:timesheet) { create(:timesheet, pay_period: pay_period, employee: employee, approved_at: nil) }
    let(:client) { create(:client, ihss_authorized_hours: 40) }
    let(:event) do
      create(:calendar_event, starts_at: pay_period.starts_at + 1.day, ends_at: pay_period.starts_at + 1.day + 8.hours).tap do |row|
        row.event_participants.create!(participant: client)
      end
    end
    let!(:shift) { create(:shift, employee: employee, timesheet: timesheet, calendar_event: event, ihss: false) }

    def alert_message
      alert = flash[:alert]
      alert.is_a?(Hash) ? alert[:message] : alert
    end

    describe "POST approve and unapprove" do
      it "removes an occurrence approval on unapprove" do
        ShiftOccurrenceApproval.approve!(shift: shift, occurrence_starts_at: event.starts_at)

        post unapprove_shift_url(shift), params: { occurrence_starts_at: event.starts_at.iso8601, pay_period_id: pay_period.id }

        expect(response).to have_http_status(:redirect)
        expect(ShiftOccurrenceApproval.where(shift_id: shift.id)).to be_empty
      end

      it "infers the single occurrence of a non-recurring shift when none is given" do
        post approve_shift_url(shift), params: { pay_period_id: pay_period.id }

        expect(ShiftOccurrenceApproval.where(shift_id: shift.id).count).to eq(1)
      end

      it "locks approve and unapprove once the period is finalized" do
        pay_period.update!(finalized_at: Time.current)

        post approve_shift_url(shift), params: { occurrence_starts_at: event.starts_at.iso8601, pay_period_id: pay_period.id }
        expect(alert_message).to eq(I18n.t("pay_periods.finalized_locked"))

        ShiftOccurrenceApproval.approve!(shift: shift, occurrence_starts_at: event.starts_at)
        post unapprove_shift_url(shift), params: { occurrence_starts_at: event.starts_at.iso8601, pay_period_id: pay_period.id }

        expect(ShiftOccurrenceApproval.where(shift_id: shift.id).count).to eq(1)
      end

      it "requires an occurrence for a recurring shift" do
        create(:calendar_recurring_pattern, calendar_event: event, recurring_type: :daily, offset: 1, end_date: nil)

        post approve_shift_url(shift.reload), params: { pay_period_id: pay_period.id }

        expect(alert_message).to eq(I18n.t("shifts.occurrence_required"))
        expect(ShiftOccurrenceApproval.where(shift_id: shift.id)).to be_empty
      end
    end

    describe "PATCH ihss" do
      let(:ihss_params) { { ihss: true, occurrence_starts_at: event.starts_at.iso8601, pay_period_id: pay_period.id } }

      it "refuses to toggle IHSS per shift when assignment mode is period" do
        Setting.ihss_assignment_mode = "period"

        patch ihss_shift_url(shift), params: ihss_params, as: :json

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body["error"]).to eq(I18n.t("shifts.ihss_shift_mode_required"))
        expect(ShiftOccurrenceOverride.where(shift_id: shift.id)).to be_empty
      ensure
        Setting.ihss_assignment_mode = "shift"
      end

      it "clears the override when IHSS is turned off" do
        Setting.ihss_assignment_mode = "shift"
        patch ihss_shift_url(shift), params: ihss_params, as: :json
        expect(ShiftOccurrenceOverride.where(shift_id: shift.id)).to exist

        patch ihss_shift_url(shift), params: ihss_params.merge(ihss: false), as: :json

        expect(response).to have_http_status(:ok)
        expect(response.parsed_body["ihss"]).to be(false)
      end

      it "requires an occurrence for a recurring shift" do
        Setting.ihss_assignment_mode = "shift"
        create(:calendar_recurring_pattern, calendar_event: event, recurring_type: :daily, offset: 1, end_date: nil)

        patch ihss_shift_url(shift.reload), params: ihss_params.except(:occurrence_starts_at), as: :json

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body["error"]).to eq(I18n.t("shifts.occurrence_required"))
      end
    end

    describe "PATCH service_type" do
      let(:overnight) do
        ServiceType.find_or_create_by!(name: "Overnight") do |row|
          row.color = "#15803D"
          row.billable = true
          row.payable = true
        end
      end

      it "accepts a service type slug through the legacy category param" do
        patch category_shift_url(shift), params: {
          category_id: overnight.slug,
          occurrence_starts_at: event.starts_at.iso8601,
          pay_period_id: pay_period.id,
        }

        expect(pay_period.shift_occurrences([shift.reload]).sole.service_type_id).to eq(overnight.id)
      end

      it "rejects an unknown service type" do
        patch service_type_shift_url(shift), params: {
          service_type_id: SecureRandom.uuid,
          occurrence_starts_at: event.starts_at.iso8601,
          pay_period_id: pay_period.id,
        }

        expect(alert_message).to eq(I18n.t("service_types.errors.not_assignable"))
        expect(ShiftOccurrenceOverride.where(shift_id: shift.id)).to be_empty
      end

      it "requires an occurrence for a recurring shift" do
        create(:calendar_recurring_pattern, calendar_event: event, recurring_type: :daily, offset: 1, end_date: nil)

        patch service_type_shift_url(shift.reload), params: { service_type_id: overnight.id, pay_period_id: pay_period.id }

        expect(alert_message).to eq(I18n.t("shifts.occurrence_required"))
      end
    end

    describe "POST bulk_approve" do
      it "approves every unapproved occurrence for the period when approve_all is set" do
        post bulk_approve_shifts_url, params: { pay_period_id: pay_period.id, approve_all: "true" }

        expect(ShiftOccurrenceApproval.where(shift_id: shift.id).count).to eq(1)
      end

      it "limits approve_all to the given client" do
        other_client = create(:client)
        other_event = create(:calendar_event, starts_at: pay_period.starts_at + 2.days, ends_at: pay_period.starts_at + 2.days + 4.hours)
        other_event.event_participants.create!(participant: other_client)
        other_shift = create(:shift, employee: employee, timesheet: timesheet, calendar_event: other_event)

        post bulk_approve_shifts_url, params: { pay_period_id: pay_period.id, client_id: client.id, approve_all: "true" }

        expect(ShiftOccurrenceApproval.where(shift_id: shift.id).count).to eq(1)
        expect(ShiftOccurrenceApproval.where(shift_id: other_shift.id)).to be_empty
      end

      it "accepts parallel shift_ids and occurrence_starts_ats arrays" do
        post bulk_approve_shifts_url, params: {
          pay_period_id: pay_period.id,
          shift_ids: [shift.id],
          occurrence_starts_ats: [event.starts_at.iso8601],
        }

        expect(ShiftOccurrenceApproval.where(shift_id: shift.id).count).to eq(1)
      end

      it "ignores incomplete array pairs" do
        post bulk_approve_shifts_url, params: { pay_period_id: pay_period.id, shift_ids: [shift.id], occurrence_starts_ats: [""] }

        expect(ShiftOccurrenceApproval.where(shift_id: shift.id)).to be_empty
      end

      it "refuses to approve in a finalized period" do
        pay_period.update!(finalized_at: Time.current)

        post bulk_approve_shifts_url, params: { pay_period_id: pay_period.id, approve_all: "true" }

        expect(alert_message).to eq(I18n.t("pay_periods.finalized_locked"))
        expect(ShiftOccurrenceApproval.where(shift_id: shift.id)).to be_empty
      end
    end
  end

  describe "bulk approve authorization" do
    it "skips shifts the facilitator does not manage while approving the ones they do" do
      job_title = create(:job_title)
      job_title.add_role(:update, Timesheet)
      job_title.add_role(:show, Timesheet)
      facilitator = create(:employee, :employed)
      facilitator.assign_job_title(job_title)
      user = create(:user, person: create(:person, employee: facilitator.reload))
      user.confirm
      managed_client = create(:client)
      foreign_client = create(:client)
      create(:clients_manager, manager: facilitator, client: managed_client, starts_at: 1.week.ago)
      period = create(:pay_period, finalized_at: nil, approved_at: nil)

      shifts = [managed_client, foreign_client].map do |row_client|
        worker = create(:employee, :employed)
        timesheet = create(:timesheet, pay_period: period, employee: worker, approved_at: nil)
        row_event = create(:calendar_event, starts_at: period.starts_at + 1.day, ends_at: period.starts_at + 1.day + 4.hours)
        row_event.event_participants.create!(participant: row_client)
        [create(:shift, employee: worker, timesheet: timesheet, calendar_event: row_event), row_event]
      end

      sign_in user
      post bulk_approve_shifts_url, params: {
        pay_period_id: period.id,
        approvals: shifts.map { |row, row_event| { shift_id: row.id, occurrence_starts_at: row_event.starts_at.iso8601 } },
      }

      expect(ShiftOccurrenceApproval.where(shift_id: shifts.first.first.id).count).to eq(1)
      expect(ShiftOccurrenceApproval.where(shift_id: shifts.last.first.id)).to be_empty
    end
  end
end
