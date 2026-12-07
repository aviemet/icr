require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Settings::ServiceTypes", type: :request do
  login_user(:admin)

  describe "GET /settings/calendar/service_types" do
    it "renders the service types page" do
      create(:service_type, name: "Personal Care #{SecureRandom.hex(4)}")

      get settings_service_types_path

      expect(response).to have_http_status(:ok)
    end

    it "ships the open shift and non-shift event adornment settings" do
      get settings_service_types_path

      expect(inertia.props[:settings]).to include(*Setting::SPECIAL_EVENT_ADORNMENT_KEYS)
    end

    it "lists system types first and flags types that shifts use" do
      used = create(:service_type, name: "Aaa Used #{SecureRandom.hex(4)}", position: 0)
      unused = create(:service_type, name: "Aaa Unused #{SecureRandom.hex(4)}", position: 0)
      create(:shift, service_type: used)

      get settings_service_types_path

      rows = inertia.props.deep_symbolize_keys[:service_types]
      systems = rows.pluck(:system)
      expect(systems).to eq(systems.sort_by { |system| system ? 0 : 1 })
      expect(rows.find { |row| row[:slug] == used.slug }[:in_use]).to be(true)
      expect(rows.find { |row| row[:slug] == unused.slug }[:in_use]).to be(false)
    end
  end

  describe "POST /settings/calendar/service_types" do
    it "creates a custom service type" do
      name = "Community Outing #{SecureRandom.hex(4)}"

      expect {
        post settings_service_types_path, params: {
          service_type: {
            name: name,
            color: "#0B7A75",
            billable: true,
            payable: true,
            requires_notes: true,
            tracks_mileage: true,
            active: true,
          },
        }
      }.to change(ServiceType, :count).by(1)

      expect(response).to redirect_to(settings_service_types_path)
      created = ServiceType.find_by!(name: name)
      expect(created.requires_notes).to be(true)
      expect(created.tracks_mileage).to be(true)
      expect(created.system).to be(false)
    end
  end

  describe "PATCH /settings/calendar/service_types/:slug" do
    it "updates a service type" do
      service_type = create(:service_type, name: "Editable #{SecureRandom.hex(4)}", color: "#2F6FED", assignable: true)

      patch settings_service_type_path(service_type), params: {
        service_type: {
          name: service_type.name,
          color: "#E8590C",
          billable: false,
          counts_toward_coverage: false,
          payable: true,
          requires_notes: true,
          tracks_mileage: false,
          active: true,
          assignable: false,
        },
      }

      expect(response).to redirect_to(settings_service_types_path)
      service_type.reload
      expect(service_type.color).to eq("#E8590C")
      expect(service_type.billable).to be(false)
      expect(service_type.counts_toward_coverage).to be(false)
      expect(service_type.requires_notes).to be(true)
      expect(service_type.assignable).to be(false)
    end
  end

  describe "event adornments" do
    it "persists the left border and both bars on create and clears them on update" do
      name = "Bordered #{SecureRandom.hex(4)}"

      post settings_service_types_path, params: {
        service_type: {
          name: name,
          color: "#0B7A75",
          border_left_color: "#E8590C",
          bar_left_color: "#2F9E44",
          bar_right_color: "#7048E8",
        },
      }

      created = ServiceType.find_by!(name: name)
      expect(created.border_left_color).to eq("#E8590C")
      expect(created.bar_left_color).to eq("#2F9E44")
      expect(created.bar_right_color).to eq("#7048E8")

      patch settings_service_type_path(created), params: {
        service_type: { name: name, border_left_color: "", bar_left_color: "", bar_right_color: "#7048E8" },
      }

      created.reload
      expect(created.border_left_color).to be_nil
      expect(created.bar_left_color).to be_nil
      expect(created.bar_right_color).to eq("#7048E8")
    end

    it "rejects a malformed border color" do
      service_type = create(:service_type, name: "Invalid Border #{SecureRandom.hex(4)}")

      patch settings_service_type_path(service_type), params: {
        service_type: { name: service_type.name, border_left_color: "orange" },
      }

      expect(service_type.reload.border_left_color).to be_nil
    end
  end

  describe "DELETE /settings/calendar/service_types/:slug" do
    it "deletes a custom service type" do
      service_type = create(:service_type, name: "Temp Type #{SecureRandom.hex(4)}")
      slug = service_type.slug

      delete settings_service_type_path(slug)

      expect(response).to redirect_to(settings_service_types_path)
      expect(flash[:alert]).to be_blank
      expect(ServiceType.find_by(slug: slug)).to be_nil
    end

    it "archives a service type that shifts use and keeps the record" do
      service_type = create(:service_type, name: "Used Type #{SecureRandom.hex(4)}")
      create(:shift, service_type: service_type)

      expect {
        delete settings_service_type_path(service_type)
      }.not_to change(ServiceType, :count)

      expect(response).to redirect_to(settings_service_types_path)
      expect(service_type.reload.active).to be(false)
    end

    it "archives a system service type instead of deleting it" do
      service_type = ServiceType.find_by(slug: "regular") || create(:service_type, :system)

      expect {
        delete settings_service_type_path(service_type)
      }.not_to change(ServiceType, :count)

      expect(service_type.reload.active).to be(false)
    end

    it "restores an archived service type" do
      service_type = create(:service_type, active: false)

      patch settings_service_type_path(service_type), params: { service_type: { active: true } }

      expect(service_type.reload.active).to be(true)
    end
  end
end
