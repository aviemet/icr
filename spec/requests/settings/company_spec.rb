require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Settings::Companies", type: :request do
  login_user(:admin)

  describe "GET /show" do
    it "renders a successful response" do
      get settings_company_url

      expect(response).to be_successful
      expect_inertia.to render_component "Settings/Company/Details"
      expect(inertia.props[:regional_center_options]).to be_present
      expect(inertia.props[:company]).to include(
        square_logo_url: nil,
        banner_logo_url: nil,
      )
    end

    it "includes street and city on regional center options" do
      regional_center = create(:regional_center, name: "Test Regional Center", active: true)
      create(
        :address,
        contact: regional_center.contact,
        address: "100 Main Street",
        city: "Oakland",
      )

      get settings_company_url

      option = inertia.props[:regional_center_options].find { |entry| entry[:id] == regional_center.id }
      expect(option).to include(
        name: "Test Regional Center",
        street: "100 Main Street",
        city: "Oakland",
      )
    end
  end

  describe "PATCH /update" do
    it "updates the company name" do
      company = Company.instance

      patch settings_company_url, params: {
        company: { name: "Updated Agency" }
      }

      expect(response).to redirect_to(settings_company_path)
      expect(company.reload.name).to eq("Updated Agency")
      expect(Setting.company_name).to eq("Updated Agency")
    end

    it "updates the company regional center" do
      company = Company.instance
      regional_center = create(:regional_center)

      patch settings_company_url, params: {
        company: { regional_center_id: regional_center.id }
      }

      expect(response).to redirect_to(settings_company_path)
      expect(company.reload.regional_center).to eq(regional_center)
    end
  end

  describe "POST /settings/company/square_logo" do
    it "attaches a square logo" do
      company = Company.instance
      file = fixture_file_upload(
        Rails.root.join("spec/fixtures/files/sample.png"),
        "image/png",
      )

      expect {
        post settings_company_square_logo_url, params: { square_logo: file }
      }.to change { company.reload.square_logo.attached? }.from(false).to(true)

      expect(response).to redirect_to(settings_company_path)
    end
  end

  describe "DELETE /settings/company/square_logo" do
    it "purges the square logo" do
      company = Company.instance
      company.square_logo.attach(
        io: Rails.root.join("spec/fixtures/files/sample.png").open,
        filename: "square.png",
        content_type: "image/png",
      )

      expect {
        delete settings_company_square_logo_url
      }.to change { company.reload.square_logo.attached? }.from(true).to(false)

      expect(response).to redirect_to(settings_company_path)
    end
  end

  describe "POST /settings/company/banner_logo" do
    it "attaches a banner logo" do
      company = Company.instance
      file = fixture_file_upload(
        Rails.root.join("spec/fixtures/files/sample.png"),
        "image/png",
      )

      expect {
        post settings_company_banner_logo_url, params: { banner_logo: file }
      }.to change { company.reload.banner_logo.attached? }.from(false).to(true)

      expect(response).to redirect_to(settings_company_path)
    end
  end

  describe "DELETE /settings/company/banner_logo" do
    it "purges the banner logo" do
      company = Company.instance
      company.banner_logo.attach(
        io: Rails.root.join("spec/fixtures/files/sample.png").open,
        filename: "banner.png",
        content_type: "image/png",
      )

      expect {
        delete settings_company_banner_logo_url
      }.to change { company.reload.banner_logo.attached? }.from(true).to(false)

      expect(response).to redirect_to(settings_company_path)
    end
  end

  describe "GET /show logo props" do
    it "includes logo urls when attached" do
      company = Company.instance
      company.square_logo.attach(
        io: Rails.root.join("spec/fixtures/files/sample.png").open,
        filename: "square.png",
        content_type: "image/png",
      )
      company.banner_logo.attach(
        io: Rails.root.join("spec/fixtures/files/sample.png").open,
        filename: "banner.png",
        content_type: "image/png",
      )

      get settings_company_url

      expect(inertia.props[:company][:square_logo_url]).to be_present
      expect(inertia.props[:company][:banner_logo_url]).to be_present
      expect(inertia.props[:settings][:square_logo_url]).to eq(inertia.props[:company][:square_logo_url])
    end
  end
end
