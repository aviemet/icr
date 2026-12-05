# frozen_string_literal: true

require "rails_helper"
require_relative "../support/devise"

RSpec.describe "/report_requests" do
  include ActiveJob::TestHelper

  login_user(:admin)

  let!(:definition) { create(:report_definition) }

  describe "GET /reports/history" do
    it "renders the history page with the user's runs" do
      run = create(:report_request, report_definition: definition, requested_by: @user)

      get report_history_url

      expect(response).to be_successful
      expect_inertia.to render_component "Reports/History"
      expect(inertia.props[:report_requests].pluck(:id)).to eq([run.id])
    end
  end

  describe "POST /create" do
    it "casts typed filters, keeps the format choice, and returns to the run page" do
      ActiveJob::Base.queue_adapter = :test

      post report_requests_url, params: {
        report_definition_id: definition.id,
        report_request: { within_days: "21", include_expired: "false", format: "csv" },
      }

      expect(response).to redirect_to(report_definition_url(definition))
      request = ReportRequest.last
      expect(request.params).to eq("within_days" => 21, "include_expired" => false, "format" => "csv")
      expect(Reports::GenerateJob).to have_been_enqueued.with(request.id)
    end

    it "returns filter errors to the form without creating a request" do
      expect {
        post report_requests_url, params: {
          report_definition_id: definition.id,
          report_request: { within_days: "0" },
        }
      }.not_to change(ReportRequest, :count)

      expect(response).to redirect_to(report_definition_url(definition))
      expect(session[:inertia_errors].keys.map(&:to_s)).to include("within_days")
    end
  end

  describe "GET /download" do
    it "records a sensitive access event when the report contains PHI" do
      face_sheet = create(:report_definition, :client_face_sheet)
      run = create(:report_request, report_definition: face_sheet, requested_by: @user, status: "complete")
      payload = "%PDF"
      run.file.attach(io: StringIO.new("%PDF"), filename: "face.pdf", content_type: "application/pdf")

      expect {
        get download_report_request_url(run)
      }.to change { SensitiveAccessEvent.where(action: "report_download", record_id: run.id).count }.by(1)

      expect(response).to have_http_status(:ok)
      expect(response.body.b).to eq(payload.b)
      expect(response.headers["Content-Disposition"]).to include("attachment")
    end

    it "skips the audit event for reports without PHI" do
      run = create(:report_request, report_definition: definition, requested_by: @user, status: "complete")
      run.file.attach(io: StringIO.new("data"), filename: "report.csv", content_type: "text/csv")

      expect { get download_report_request_url(run) }.not_to change(SensitiveAccessEvent, :count)
    end
  end
end
