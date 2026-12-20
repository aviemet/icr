# == Schema Information
#
# Table name: prescriptions
#
#  id                       :uuid             not null, primary key
#  administration_mode      :integer          default("assisted_self"), not null
#  controlled_schedule      :integer
#  discontinued_at          :datetime
#  discontinued_reason      :text
#  ends_at                  :date
#  instructions             :text
#  prn_follow_up_minutes    :integer
#  prn_indication           :text
#  prn_max_doses_per_day    :integer
#  prn_min_interval_minutes :integer
#  rx_number                :text
#  starts_at                :date
#  track_inventory          :boolean          default(FALSE), not null
#  units_per_dose           :decimal(, )      default(1.0), not null
#  created_at               :datetime         not null
#  updated_at               :datetime         not null
#  client_id                :uuid             not null
#  doctor_id                :uuid             not null
#  dosage_id                :uuid             not null
#  medication_id            :uuid             not null
#  pharmacy_id              :uuid
#  replaces_id              :uuid
#
# Indexes
#
#  index_prescriptions_on_client_id      (client_id)
#  index_prescriptions_on_doctor_id      (doctor_id)
#  index_prescriptions_on_dosage_id      (dosage_id)
#  index_prescriptions_on_medication_id  (medication_id)
#  index_prescriptions_on_pharmacy_id    (pharmacy_id)
#  index_prescriptions_on_replaces_id    (replaces_id)
#
# Foreign Keys
#
#  fk_rails_...  (client_id => clients.id)
#  fk_rails_...  (doctor_id => doctors.id)
#  fk_rails_...  (dosage_id => dosages.id)
#  fk_rails_...  (medication_id => medications.id)
#  fk_rails_...  (pharmacy_id => pharmacies.id)
#  fk_rails_...  (replaces_id => prescriptions.id)
#
require "rails_helper"

RSpec.describe Prescription do
  describe "Validations" do
    it "is valid with valid attributes" do
      expect(build(:prescription)).to be_valid
    end

    it "is invalid with missing attributes" do
      %i().each do |attr|
        expect(build(:prescription, attr => nil)).not_to be_valid
      end
    end
  end

  describe "Scopes" do
    describe "active" do
      it "only returns active prescriptions" do
        client = create(:client)
        active = create(:prescription, :active, { client: })
        create(:prescription, :historical, { client: })

        expect(client.prescriptions.active).to eq([active])
      end
    end

    describe "active_on" do
      it "matches active_on? for open-ended, bounded, future, and ended orders" do
        client = create(:client)
        day = Date.new(2026, 6, 15)
        open_ended = create(:prescription, client:, starts_at: nil, ends_at: nil)
        ends_today = create(:prescription, client:, starts_at: day - 10, ends_at: day)
        future = create(:prescription, client:, starts_at: day + 1)
        ended = create(:prescription, client:, starts_at: day - 30, ends_at: day - 1)

        expect(client.prescriptions.active_on(day)).to contain_exactly(open_ended, ends_today)
        expect([open_ended, ends_today, future, ended].select { |prescription| prescription.active_on?(day) })
          .to contain_exactly(open_ended, ends_today)
      end
    end

    describe "historical" do
      it "only returns historical prescriptions" do
        client = create(:client)
        create(:prescription, :active, { client: })
        historical = create(:prescription, :historical, { client: })

        expect(client.prescriptions.historical).to eq([historical])
      end
    end
  end
end
