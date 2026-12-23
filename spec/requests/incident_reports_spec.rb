require "rails_helper"
require_relative "../support/devise"

RSpec.describe "/incident_reports" do
  login_user(:admin)

  def valid_attributes
    client = create(:client)
    reported_by_employee = create(:employee, :employed)
    reported_to_employee = create(:employee, :employed)
    {
      incident_report: {
        **attributes_for(:incident_report).except(:client_id, :reported_by_id, :reported_to_id),
        client_id: client.id,
        reported_by_id: reported_by_employee.person_id,
        reported_to_id: reported_to_employee.person_id
      }
    }
  end

  def invalid_attributes
    {
      incident_report: { client_id: nil }
    }
  end

  def new_attributes
    attributes_for(:incident_report).slice(:occurred_at, :reported_at, :agency_notified_at, :location)
  end

  describe "GET /index" do
    it "renders a successful response" do
      incident_report = create(:incident_report)
      get incident_reports_url
      expect(response).to be_successful
      expect_inertia.to render_component "Operations/IncidentReports/Index"
      serialized = inertia.props[:incident_reports].find { |row| row[:id] == incident_report.id }
      expect(serialized[:location]).to eq(incident_report.location)
      expect(serialized).not_to have_key(:client)
      expect(serialized).not_to have_key(:doctor)
      expect(serialized).not_to have_key(:description)
    end

    it "lists only unfinalized reports with status=open" do
      open_report = create(:incident_report)
      create(:incident_report, finalized_at: Time.current)

      get incident_reports_url(status: "open")

      expect(inertia.props[:incident_reports].pluck(:id)).to eq([open_report.id])
    end
  end

  describe "GET /show" do
    it "renders a successful response" do
      incident_report = create(:incident_report)
      get incident_report_url(incident_report)
      expect(response).to be_successful
      expect_inertia.to render_component "Operations/IncidentReports/Show"
    end

    it "ships can_finalize for an open report" do
      incident_report = create(:incident_report)
      get incident_report_url(incident_report)

      expect(inertia.props[:can_finalize] || inertia.props["can_finalize"]).to be(true)
    end

    it "ships can_finalize false after finalize" do
      incident_report = create(:incident_report, finalized_at: Time.current)
      get incident_report_url(incident_report)

      shown = inertia.props[:incident_report] || inertia.props["incident_report"]
      expect(shown[:finalized_at] || shown["finalized_at"]).to be_present
      expect(inertia.props[:can_finalize] || inertia.props["can_finalize"]).to be(false)
    end

    it "keeps show answers, catalog snapshot, and export payload on the same keys" do
      incident_report = create(
        :incident_report,
        client_name: "Jordan Hale",
        client_sex: "female",
        incident_types: ["abuse_physical"],
        police_contacted: true,
        police_badge: "4412",
      )
      get incident_report_url(incident_report)

      shown = inertia.props[:incident_report] || inertia.props["incident_report"]
      payload = IncidentReports::SirExportPayload.call(incident_report)
      sir_form = shown[:sir_form] || shown["sir_form"]

      expect(shown[:client_name] || shown["client_name"]).to eq(payload[:client_name])
      expect(shown[:client_sex] || shown["client_sex"]).to eq(payload[:client_sex])
      expect(shown[:incident_types] || shown["incident_types"]).to eq(payload[:incident_types])
      expect(shown[:police_badge] || shown["police_badge"]).to eq(payload[:police_badge])
      expect(sir_form[:revision] || sir_form["revision"]).to eq(incident_report.sir_form_revision)
      expect(shown[:sir_form_revision] || shown["sir_form_revision"]).to eq(incident_report.sir_form_revision)
    end
  end

  describe "GET /new" do
    it "renders a successful response" do
      get new_incident_report_url
      expect(response).to be_successful
      expect_inertia.to render_component "Operations/IncidentReports/New"
    end

    it "ships the current SIR catalog with the form payload" do
      get new_incident_report_url

      report = inertia.props[:incident_report] || inertia.props["incident_report"]
      sir_form = report[:sir_form] || report["sir_form"]
      type_groups = Array(sir_form[:type_groups] || sir_form["type_groups"])
      type_keys = type_groups.flat_map do |group|
        Array(group[:options] || group["options"]).map { |option| option[:value] || option["value"] }
      end
      option_lists = sir_form[:option_lists] || sir_form["option_lists"]
      agencies = Array(sir_form[:agencies] || sir_form["agencies"])

      expect(sir_form[:revision] || sir_form["revision"]).to eq(IncidentReports::SirForm.current.revision)
      expect(type_keys).to eq(IncidentReports::SirForm.current.type_keys)
      expect(option_lists.keys.map(&:to_s)).to eq(IncidentReports::SirForm.current.option_lists.keys)
      expect(agencies.map { |agency| agency[:key] || agency["key"] }).to eq(
        IncidentReports::SirForm.current.agencies.map { |agency| agency.fetch("key") },
      )
    end
  end

  describe "GET /edit" do
    it "renders a successful response" do
      incident_report = create(:incident_report)
      get edit_incident_report_url(incident_report)
      expect(response).to be_successful
      expect_inertia.to render_component "Operations/IncidentReports/Edit"
    end

    it "forbids edit when finalized" do
      incident_report = create(:incident_report, finalized_at: Time.current)
      get edit_incident_report_url(incident_report)
      expect(response).to have_http_status(:redirect).or have_http_status(:forbidden)
    end
  end

  describe "POST /create" do
    context "with valid parameters" do
      it "creates a new IncidentReport" do
        expect {
          post incident_reports_url, params: valid_attributes
        }.to change(IncidentReport, :count).by(1)
      end

      it "redirects to the created incident_report" do
        post incident_reports_url, params: valid_attributes
        expect(response).to redirect_to(incident_report_url(IncidentReport.last))
      end
    end

    context "with invalid parameters" do
      it "does not create a new IncidentReport" do
        expect {
          post incident_reports_url, params: invalid_attributes
        }.not_to change(IncidentReport, :count)
      end

      it "redirects to new incident_report" do
        post incident_reports_url, params: invalid_attributes
        expect(response).to redirect_to(new_incident_report_path)
      end
    end
  end

  describe "PATCH /update" do
    context "with valid parameters" do
      it "updates the requested incident_report" do
        incident_report = create(:incident_report)
        attrs = new_attributes
        patch incident_report_url(incident_report), params: { incident_report: attrs }
        incident_report.reload
        expect(incident_report.location).to eq(attrs[:location])
        expect(incident_report.occurred_at).to be_within(1.second).of(attrs[:occurred_at])
      end

      it "redirects to the incident_report" do
        incident_report = create(:incident_report)
        patch incident_report_url(incident_report), params: { incident_report: new_attributes }
        incident_report.reload
        expect(response).to redirect_to(incident_report_url(incident_report))
      end
    end

    context "with invalid parameters" do
      it "redirects to edit incident_report" do
        incident_report = create(:incident_report)
        patch incident_report_url(incident_report), params: invalid_attributes
        expect(response).to redirect_to(edit_incident_report_path(incident_report))
      end
    end
  end

  describe "DELETE /destroy" do
    it "destroys the requested incident_report" do
      incident_report = create(:incident_report)
      expect {
        delete incident_report_url(incident_report)
      }.to change(IncidentReport, :count).by(-1)
    end

    it "redirects to the incident_reports list" do
      incident_report = create(:incident_report)
      delete incident_report_url(incident_report)
      expect(response).to redirect_to(incident_reports_url)
    end

    it "forbids destroy when finalized" do
      incident_report = create(:incident_report, finalized_at: Time.current)
      expect {
        delete incident_report_url(incident_report)
      }.not_to change(IncidentReport, :count)
      expect(response).to have_http_status(:redirect).or have_http_status(:forbidden)
    end
  end

  describe "POST /finalize" do
    it "stamps finalized_at and redirects to show" do
      incident_report = create(:incident_report)

      post finalize_incident_report_url(incident_report)

      expect(incident_report.reload).to be_finalized
      expect(response).to redirect_to(incident_report_url(incident_report))
    end

    it "rejects a second finalize" do
      incident_report = create(:incident_report, finalized_at: Time.current)

      post finalize_incident_report_url(incident_report)

      expect(response).to have_http_status(:redirect).or have_http_status(:forbidden)
    end

    it "blocks update after finalize" do
      incident_report = create(:incident_report)
      post finalize_incident_report_url(incident_report)

      patch incident_report_url(incident_report), params: { incident_report: new_attributes }

      expect(response).to have_http_status(:redirect).or have_http_status(:forbidden)
      expect(incident_report.reload.location).not_to eq(new_attributes[:location])
    end

    it "keeps show available after finalize" do
      incident_report = create(:incident_report)
      post finalize_incident_report_url(incident_report)

      get incident_report_url(incident_report)

      expect(response).to be_successful
      expect_inertia.to render_component "Operations/IncidentReports/Show"
    end
  end

  describe "FIR and POST /escalate_to_sir" do
    it "ships can_escalate_to_sir true and empty sir_exports for an open FIR" do
      fir = create(:incident_report, report_type: "fir", fir_category: "medication_error", medication_name: "Aspirin")
      get incident_report_url(fir)

      shown = inertia.props[:incident_report] || inertia.props["incident_report"]
      expect(shown[:report_type] || shown["report_type"]).to eq("fir")
      expect(shown[:sir_exports] || shown["sir_exports"]).to eq([])
      expect(inertia.props[:can_escalate_to_sir] || inertia.props["can_escalate_to_sir"]).to be(true)
    end

    it "escalates an open FIR to SIR and redirects to edit" do
      fir = create(:incident_report, report_type: "fir", fir_category: "behavioral")

      post escalate_to_sir_incident_report_url(fir)

      expect(response).to redirect_to(edit_incident_report_path(fir))
      expect(fir.reload).to be_sir
    end
  end
end
