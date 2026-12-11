# == Schema Information
#
# Table name: client_emergency_plan_responses
#
#  id                :uuid             not null, primary key
#  description       :text
#  kind              :integer          default("fire"), not null
#  label             :string
#  position          :integer          default(0), not null
#  created_at        :datetime         not null
#  updated_at        :datetime         not null
#  emergency_plan_id :uuid             not null
#
# Indexes
#
#  index_client_emergency_plan_responses_on_emergency_plan_id  (emergency_plan_id)
#  index_eap_responses_named_kind                              (emergency_plan_id,kind) UNIQUE WHERE (kind <> 3)
#
# Foreign Keys
#
#  fk_rails_...  (emergency_plan_id => client_emergency_plans.id)
#
class Client::EmergencyPlanResponse < ApplicationRecord
  self.table_name = "client_emergency_plan_responses"

  NAMED_KINDS = %w[fire flood earthquake].freeze

  encrypts :description

  belongs_to :emergency_plan,
    class_name: "Client::EmergencyPlan",
    inverse_of: :responses

  enum :kind, {
    fire: 0,
    flood: 1,
    earthquake: 2,
    other: 3
  }, prefix: true

  validates :kind, presence: true
  validates :label, presence: true, if: :kind_other?
  validates :kind, uniqueness: { scope: :emergency_plan_id }, unless: :kind_other?
  validate :named_kind_unique_among_siblings

  scope :ordered, -> { order(:position, :created_at) }

  private

  def named_kind_unique_among_siblings
    return if kind_other? || emergency_plan.blank?

    siblings = emergency_plan.responses.reject { |response|
      response == self || response.marked_for_destruction?
    }
    return unless siblings.any? { |response| response.kind == kind && !response.kind_other? }

    errors.add(:kind, :taken)
  end
end
