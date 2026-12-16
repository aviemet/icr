require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "/settings/pipeline_stages" do
  describe "GET /index" do
    login_user(:admin)

    it "renders pipeline stages" do
      stage = create(:employee_pipeline_stage)

      get settings_pipeline_stages_url

      expect(response).to have_http_status(:ok)
      expect_inertia.to render_component "Settings/PipelineStages"
      expect(inertia.props[:pipeline_stages].pluck(:id)).to include(stage.id)
    end
  end

  describe "POST /create" do
    login_user(:admin)

    it "creates a pipeline stage" do
      expect {
        post settings_pipeline_stages_url, params: {
          pipeline_stage: { name: "Custom Screen #{SecureRandom.hex(4)}", position: 99, active: true },
        }
      }.to change(Employee::PipelineStage, :count).by(1)

      expect(response).to redirect_to(settings_pipeline_stages_url)
    end
  end
end
