require "rails_helper"

RSpec.describe "Settings::IspTemplates" do
  let(:admin) { create(:user, :admin) }

  before { sign_in admin }

  it "renders the index and creates, updates, and removes templates" do
    get settings_isp_templates_path
    expect(response).to have_http_status(:ok)

    post settings_isp_templates_path, params: {
      isp_template: {
        name: "Independent Living Plan",
        review_cadence: "quarterly",
        isp_template_objectives_attributes: [
          { title: "Budgeting", category: "Finance", position: 0 },
        ],
      },
    }
    expect(response).to redirect_to(settings_isp_templates_path)

    template = IspTemplate.find_by!(name: "Independent Living Plan")
    expect(template.isp_template_objectives.count).to eq(1)

    patch settings_isp_template_path(template.slug), params: {
      isp_template: { name: "Updated Living Plan" },
    }
    expect(response).to redirect_to(settings_isp_templates_path)
    expect(template.reload.name).to eq("Updated Living Plan")

    delete settings_isp_template_path(template.slug)
    expect(response).to redirect_to(settings_isp_templates_path)
    expect(IspTemplate.exists?(template.id)).to be(false)
  end
end
