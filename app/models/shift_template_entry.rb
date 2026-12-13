# == Schema Information
#
# Table name: shift_template_entries
#
#  id                :uuid             not null, primary key
#  day_of_week       :integer
#  ends_at           :time
#  starts_at         :time
#  created_at        :datetime         not null
#  updated_at        :datetime         not null
#  employee_id       :uuid             not null
#  service_type_id   :uuid             not null
#  shift_template_id :uuid             not null
#
# Indexes
#
#  index_shift_template_entries_on_employee_id        (employee_id)
#  index_shift_template_entries_on_service_type_id    (service_type_id)
#  index_shift_template_entries_on_shift_template_id  (shift_template_id)
#
# Foreign Keys
#
#  fk_rails_...  (employee_id => employees.id)
#  fk_rails_...  (service_type_id => service_types.id)
#  fk_rails_...  (shift_template_id => shift_templates.id)
#
class ShiftTemplateEntry < ApplicationRecord
  resourcify

  belongs_to :shift_template
  belongs_to :employee
  belongs_to :service_type

  has_many :shift_template_entry_clients, dependent: :destroy, inverse_of: :shift_template_entry
  has_many :clients, through: :shift_template_entry_clients

  validates :day_of_week, presence: true, inclusion: { in: 0..6 }
  validates :starts_at, presence: true
  validates :ends_at, presence: true
  validate :ends_at_differs_from_starts_at
  validate :clients_match_template_owner

  before_validation :assign_default_service_type
  before_validation :assign_default_clients

  def overnight?
    return false if starts_at.blank? || ends_at.blank?

    ends_at.seconds_since_midnight <= starts_at.seconds_since_midnight
  end

  def client_ids=(ids)
    ids = Array(ids).map(&:presence).compact.map(&:to_s).uniq
    self.clients = Client.where(id: ids)
  end

  private

  def ends_at_differs_from_starts_at
    return if starts_at.blank? || ends_at.blank?
    return if ends_at.seconds_since_midnight != starts_at.seconds_since_midnight

    errors.add(:ends_at, EndsAfterStartsValidator::DEFAULT_MESSAGE)
  end

  def assign_default_service_type
    return if service_type_id.present?

    self.service_type = ServiceType.find_by(slug: "regular")
  end

  def assign_default_clients
    return if clients.any? || shift_template.blank?

    self.clients = shift_template.covered_clients
  end

  def clients_match_template_owner
    return if shift_template.blank?

    selected = clients.to_a
    if selected.empty?
      errors.add(:clients, "must include at least one client")
      return
    end

    owner_client = shift_template.client
    if owner_client
      return if selected.size == 1 && same_client?(selected.first, owner_client)

      errors.add(:clients, "must match the template client")
      return
    end

    owner_household = shift_template.household
    return if owner_household.blank?

    members = owner_household.clients.to_a
    return if selected.all? { |client| members.any? { |member| same_client?(client, member) } }

    errors.add(:clients, "must be current household members")
  end

  def same_client?(left, right)
    return true if left == right

    left.id.present? && left.id == right.id
  end
end
