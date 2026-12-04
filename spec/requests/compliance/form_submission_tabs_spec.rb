require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "/compliance/form_submissions tabs and failures", type: :request do
  login_user(:admin)

  let!(:template) { Compliance::HazardAssessmentSeed.ensure! }
  let(:household) { create(:household) }

  before do
    Flipper.enable(:compliance_forms)
    allow(Compliance::EnsureDueSubmissions).to receive(:call)
  end

  def submission(attrs = {})
    create(:compliance_form_submission, { form_template: template, household: create(:household) }.merge(attrs))
  end

  def listed_ids(tab)
    get compliance_form_submissions_url(tab: tab)
    inertia.props[:form_submissions].pluck(:id)
  end

  describe "tab filtering" do
    let!(:due_today) { submission(due_on: Date.current) }
    let!(:undated) { submission(due_on: nil) }
    let!(:overdue) { submission(due_on: 3.days.ago.to_date) }
    let!(:upcoming) { submission(due_on: 10.days.from_now.to_date) }

    it "defaults to open submissions due now or undated" do
      ids = listed_ids(nil)

      expect(ids).to include(due_today.id, undated.id, overdue.id)
      expect(ids).not_to include(upcoming.id)
    end

    it "shows only open submissions past their due date on the overdue tab" do
      ids = listed_ids("overdue")

      expect(ids).to eq([overdue.id])
    end

    it "shows every submission on the all tab" do
      expect(listed_ids("all")).to include(due_today.id, undated.id, overdue.id, upcoming.id)
    end

    it "shows submitted inspections on the submitted tab" do
      sent = create(:compliance_form_submission, :submitted, form_template: template, household: household)

      expect(listed_ids("submitted")).to eq([sent.id])
    end

    it "shows each submission with open corrective actions once on the open actions tab" do
      create(:compliance_corrective_action, form_submission: overdue)
      create(:compliance_corrective_action, form_submission: overdue)
      create(:compliance_corrective_action, form_submission: upcoming, closed_at: Time.current)

      expect(listed_ids("open_actions")).to eq([overdue.id])
    end
  end

  describe "show and edit" do
    it "renders the inspection and its edit form" do
      record = submission

      get compliance_form_submission_url(record)
      expect(inertia).to render_component("Compliance/FormSubmissions/Show")

      get edit_compliance_form_submission_url(record)
      expect(inertia).to render_component("Compliance/FormSubmissions/Edit")
    end
  end

  describe "update" do
    it "drops blank answer rows and nils blank values" do
      record = submission
      item = template.form_sections.first.form_items.first

      put compliance_form_submission_url(record), params: {
        form_submission: {
          form_answers_attributes: [
            { form_item_id: "", check_value: "pass" },
            { form_item_id: item.id, check_value: "pass", text_value: "" },
          ],
        },
      }

      answers = record.reload.form_answers
      expect(answers.count).to eq(1)
      expect(answers.first.text_value).to be_nil
    end

    it "returns to the edit form with errors when the update is invalid" do
      record = submission

      put compliance_form_submission_url(record), params: { form_submission: { status: "submitted", inspected_on: "" } }

      expect(response).to redirect_to(edit_compliance_form_submission_url(record))
      expect(record.reload).to be_draft
    end
  end

  describe "submit and close" do
    it "submits a draft and stamps the inspection date" do
      record = submission(inspected_on: nil)

      post submit_compliance_form_submission_url(record)

      expect(record.reload).to be_submitted
      expect(record.inspected_on).to eq(Date.current)
      expect(record.submitted_at).to be_present
    end

    it "closes a submitted inspection" do
      record = create(:compliance_form_submission, :submitted, form_template: template, household: household)

      post close_compliance_form_submission_url(record)

      expect(record.reload).to be_closed
      expect(record.closed_at).to be_present
    end
  end
end
