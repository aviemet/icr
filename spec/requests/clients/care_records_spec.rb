require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Client care records" do
  login_user(:admin)

  let(:client) { create(:client) }

  describe "enrollments" do
    let(:vendor) { create(:vendor) }

    it "creates, updates and destroys an enrollment, returning to the care tab" do
      expect {
        post client_enrollments_url(client), params: { enrollment: { vendor_id: vendor.id, starts_on: "2024-02-01", notes: "Day program" } }
      }.to change { client.enrollments.count }.by(1)
      expect(response).to redirect_to(client_url(client, tab: "care"))

      enrollment = client.enrollments.last
      expect(enrollment.vendor).to eq(vendor)

      put client_enrollment_url(client, enrollment), params: { enrollment: { ends_on: "2024-06-30", notes: "Ended" } }
      expect(response).to redirect_to(client_url(client, tab: "care"))
      expect(enrollment.reload.ends_on).to eq(Date.new(2024, 6, 30))
      expect(enrollment.notes).to eq("Ended")

      expect { delete client_enrollment_url(client, enrollment) }.to change { client.enrollments.count }.by(-1)
      expect(response).to redirect_to(client_url(client, tab: "care"))
    end

    it "cannot reach another client's enrollment" do
      other = create(:client_enrollment)

      expect { delete client_enrollment_url(client, other) }.not_to change(Client::Enrollment, :count)
      expect(response).to have_http_status(:not_found)
    end
  end

  describe "diagnoses" do
    it "updates and destroys a diagnosis, returning to the medical tab" do
      diagnosis = create(:client_diagnosis, client: client, name: "Before")

      put client_diagnosis_url(client, diagnosis), params: { diagnosis: { name: "After", active: false } }
      expect(response).to redirect_to(client_url(client, tab: "medical"))
      expect(diagnosis.reload.name).to eq("After")
      expect(diagnosis.active).to be(false)

      expect { delete client_diagnosis_url(client, diagnosis) }.to change { client.diagnoses.count }.by(-1)
      expect(response).to redirect_to(client_url(client, tab: "medical"))
    end

    it "cannot reach another client's diagnosis" do
      other = create(:client_diagnosis)

      expect { delete client_diagnosis_url(client, other) }.not_to change(Client::Diagnosis, :count)
      expect(response).to have_http_status(:not_found)
    end
  end

  describe "life detail" do
    it "builds the record on first save and updates it afterwards" do
      expect(client.life_detail).to be_nil

      patch client_life_detail_url(client), params: { life_detail: { adls: "Meal prep" } }
      expect(response).to redirect_to(client_url(client, tab: "profile"))
      expect(client.reload.life_detail.adls).to eq("Meal prep")

      patch client_life_detail_url(client), params: { life_detail: { routines: "Walk" } }
      expect(Client::LifeDetail.where(client: client).count).to eq(1)
      expect(client.reload.life_detail).to have_attributes(adls: "Meal prep", routines: "Walk")
    end
  end

  describe "images" do
    let(:upload) { fixture_file_upload(Rails.root.join("spec/fixtures/files/sample.png"), "image/png") }

    it "attaches an image and redirects to documents" do
      expect { post client_images_url(client), params: { image: upload } }.to change { client.reload.images.count }.by(1)
      expect(response).to redirect_to(client_url(client, tab: "documents"))
    end

    it "redirects without attaching when no file is sent" do
      post client_images_url(client)

      expect(client.reload.images.count).to eq(0)
      expect(response).to redirect_to(client_url(client, tab: "documents"))
    end

    it "purges an attached image" do
      client.images.attach(upload)

      expect { delete client_image_url(client, client.images.first) }.to change { client.reload.images.count }.by(-1)
      expect(response).to redirect_to(client_url(client, tab: "documents"))
    end
  end

  describe "without update access" do
    it "rejects writes from a user with no standing on the client" do
      sign_in create(:user)

      expect {
        post client_diagnoses_url(client), params: { diagnosis: { name: "Nope" } }
      }.not_to change(Client::Diagnosis, :count)
    end
  end
end
