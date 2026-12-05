require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "/clients/:client_slug/doctors" do
  login_user(:admin)

  describe "POST /create" do
    it "links a doctor with notes" do
      client = create(:client)
      doctor = create(:doctor)

      expect {
        post client_doctors_url(client), params: {
          doctors_client: {
            doctor_id: doctor.id,
            notes: "Primary care",
          },
        }
      }.to change(DoctorsClient, :count).by(1)

      expect(response).to redirect_to(client_url(client, tab: "medical"))
      expect(client.doctors_clients.find_by!(doctor_id: doctor.id).notes).to eq("Primary care")
    end

    it "creates and links a new doctor" do
      client = create(:client)

      expect {
        post client_doctors_url(client), params: {
          doctors_client: {
            doctor_id: "new",
            notes: "New primary care",
          },
          doctor: {
            specialty: "Family Medicine",
            person_attributes: {
              first_name: "Pat",
              last_name: "Physician",
            },
          },
        }
      }.to change(Doctor, :count).by(1)
        .and change(DoctorsClient, :count).by(1)

      doctor = Doctor.order(:created_at).last
      expect(doctor.name).to eq("Pat Physician")
      expect(doctor.specialty).to eq("Family Medicine")
      expect(response).to redirect_to(client_url(client, tab: "medical"))
      expect(client.doctors_clients.find_by!(doctor_id: doctor.id).notes).to eq("New primary care")
    end
  end

  describe "DELETE /destroy" do
    it "unlinks the doctor" do
      client = create(:client)
      doctor = create(:doctor)
      client.doctors << doctor

      expect {
        delete client_doctor_url(client, doctor)
      }.to change(DoctorsClient, :count).by(-1)

      expect(response).to redirect_to(client_url(client, tab: "medical"))
    end
  end
end
