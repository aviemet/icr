# == Schema Information
#
# Table name: clients_attendants
#
#  id           :uuid             not null, primary key
#  role         :integer          default("attendant"), not null
#  starts_at    :datetime
#  created_at   :datetime         not null
#  updated_at   :datetime         not null
#  attendant_id :uuid             not null
#  client_id    :uuid             not null
#
# Indexes
#
#  index_clients_attendants_on_attendant_id      (attendant_id)
#  index_clients_attendants_on_client_id         (client_id)
#  index_clients_attendants_unique_relationship  (attendant_id,client_id) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (attendant_id => employees.id)
#  fk_rails_...  (client_id => clients.id)
#
require "rails_helper"

RSpec.describe ClientsAttendant, type: :model do
  subject(:clients_attendant) { build(:clients_attendant) }

  describe "associations" do
    it { is_expected.to belong_to(:attendant).class_name("Employee") }
  end

  describe "validations" do
    it { is_expected.to validate_presence_of(:starts_at) }

    describe "uniqueness validation" do
      let(:attendant) { create(:employee) }
      let(:client) { create(:client) }

      before do
        create(:clients_attendant, attendant: attendant, client: client, starts_at: 2.days.ago)
        clients_attendant.attendant = attendant
        clients_attendant.client = client
        clients_attendant.starts_at = 1.day.ago
      end

      it "validates uniqueness of attendant_id scoped to client_id" do
        expect(clients_attendant).not_to be_valid
        expect(clients_attendant.errors[:attendant_id]).to include(
          I18n.t("activerecord.errors.models.clients_attendant.attributes.attendant_id.already_attends"),
        )
      end
    end
  end

  describe "requirement gates" do
    let(:attendant) { create(:employee, :employed) }
    let(:client) { create(:client) }
    let(:training) { create(:training, name: "Client Protocol") }

    before do
      requirement = create(:requirement, :for_client, scope: client, name: "Protocol")
      create(:requirement_item, requirement: requirement, fulfillable: training)
    end

    it "rejects create when client schedule requirements are unmet" do
      record = build(:clients_attendant, attendant: attendant, client: client)

      expect(record.valid?(:create)).to be(false)
      expect(record.errors[:base].join).to include("Protocol")
    end

    it "allows create when client schedule requirements are met" do
      create(:employees_training, :completed, employee: attendant, training: training)
      record = build(:clients_attendant, attendant: attendant, client: client)

      expect(record.valid?(:create)).to be(true)
    end

    it "rejects a backup create when client schedule requirements are unmet" do
      record = build(:clients_attendant, attendant: attendant, client: client, role: :backup)

      expect(record.valid?(:create)).to be(false)
      expect(record.errors[:base].join).to include("Protocol")
    end
  end

  describe "calendar color" do
    it "persists a staged color into the client's employee color map when custom colors are on" do
      client = create(:client)
      client.update_custom_attendant_colors!(true)
      assignment = create(:clients_attendant, client: client)

      assignment.update!(color: "#112233")

      expect(client.reload.color_for("employees", assignment.attendant_id)).to eq("#112233")
      expect(assignment.reload.color).to eq("#112233")
    end

    it "rejects a color write while custom colors are off" do
      assignment = create(:clients_attendant)

      assignment.color = "#112233"

      expect(assignment).not_to be_valid
      expect(assignment.errors[:color]).to be_present
    end

    it "rejects a color that is not a hex value" do
      client = create(:client)
      client.update_custom_attendant_colors!(true)
      assignment = create(:clients_attendant, client: client)

      assignment.color = "rgb(1, 2, 3)"

      expect(assignment).not_to be_valid
    end

    it "keeps colors independent per client for the same attendant" do
      attendant = create(:employee)
      first_client = create(:client)
      second_client = create(:client)
      [first_client, second_client].each { |client| client.update_custom_attendant_colors!(true) }
      first = create(:clients_attendant, client: first_client, attendant: attendant)
      second = create(:clients_attendant, client: second_client, attendant: attendant)

      first.update!(color: "#111111")
      second.update!(color: "#222222")

      expect(first_client.reload.color_for("employees", attendant.id)).to eq("#111111")
      expect(second_client.reload.color_for("employees", attendant.id)).to eq("#222222")
    end

    it "seeds the attendant's employee color when assigned while custom colors are on" do
      client = create(:client)
      client.update_custom_attendant_colors!(true)

      assignment = create(:clients_attendant, client: client)

      expect(client.reload.color_for("employees", assignment.attendant_id)).to eq(assignment.attendant.color)
    end

    it "leaves the color map untouched when assigned while custom colors are off" do
      client = create(:client)

      assignment = create(:clients_attendant, client: client)

      expect(client.reload.color_for("employees", assignment.attendant_id)).to be_nil
    end
  end

  describe "defaults" do
    it "sets starts_at to current time by default" do
      freeze_time do
        expect(described_class.new.starts_at).to be_within(1.second).of(Time.current)
      end
    end

    it "defaults role to attendant" do
      expect(described_class.new.role).to eq("attendant")
    end
  end

  describe "scopes" do
    describe ".current" do
      let!(:future_relationship) do
        create(:clients_attendant, starts_at: 1.day.from_now)
      end

      let!(:current_relationship) do
        create(:clients_attendant, starts_at: 1.day.ago)
      end

      it "includes relationships that started in the past" do
        expect(described_class.current).to include(current_relationship)
      end

      it "excludes relationships that start in the future" do
        expect(described_class.current).not_to include(future_relationship)
      end
    end

    describe ".includes_associated" do
      it "includes attendant and client associations" do
        relation = described_class.includes_associated
        expect(relation.includes_values).to include(:attendant, :client)
      end
    end
  end
end
