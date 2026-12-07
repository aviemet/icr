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
class ClientsAttendant < ApplicationRecord
  COLOR_ENTITY = "employees".freeze

  belongs_to :attendant, class_name: "Employee"
  belongs_to :client, inverse_of: :clients_attendants

  attribute :starts_at, :datetime, default: -> { Time.current }

  enum :role, { attendant: 0, backup: 1 }, default: :attendant, prefix: :role, validate: true

  validates :starts_at, presence: true

  validates :attendant_id, uniqueness: {
    scope: :client_id,
    message: :already_attends
  }

  validate :requirement_gates_for_assignment, if: -> { new_record? || client_id_changed? }
  validates :color, format: { with: ServiceType::COLOR_FORMAT }, if: -> { @color.present? }
  validate :custom_attendant_colors_enabled, if: -> { @color.present? }

  after_save :sync_color

  scope :current, -> { where(starts_at: ..Time.current) }
  scope :attendants, -> { where(role: :attendant) }
  scope :backups, -> { where(role: :backup) }

  scope :includes_associated, -> { includes([:attendant, :client]) }

  def color
    @color.presence || client&.color_for(COLOR_ENTITY, attendant_id)
  end

  def color=(value)
    @color = value.presence
  end

  def seed_color
    return if client.color_for(COLOR_ENTITY, attendant_id).present? || attendant.color.blank?

    client.set_color(COLOR_ENTITY, attendant_id, attendant.color)
  end

  private

  def sync_color
    if @color.present?
      client.set_color(COLOR_ENTITY, attendant_id, @color)
      @color = nil
    elsif saved_change_to_id? && client.custom_attendant_colors?
      seed_color
    end
  end

  def custom_attendant_colors_enabled
    return if client&.custom_attendant_colors?

    errors.add(:color, :custom_colors_disabled)
  end

  def requirement_gates_for_assignment
    return if attendant.blank? || client.blank?

    gate = Requirement::ClientScheduleGate.call(employee: attendant, client: client)
    return if gate.allowed?

    errors.add(
      :base,
      I18n.t(
        "requirements.gates.client_schedule_blocked",
        employee: attendant.name,
        client: client.name,
        names: gate.unmet_names.to_sentence,
      ),
    )
  end
end
