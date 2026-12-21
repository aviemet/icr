# == Schema Information
#
# Table name: client_isps
#
#  id                        :uuid             not null, primary key
#  ends_on                   :date
#  next_review_on            :date
#  notes                     :text
#  person_centered_summary   :text
#  review_cadence            :integer          default("quarterly"), not null
#  starts_on                 :date
#  status                    :integer          default("draft"), not null
#  strengths_and_preferences :text
#  title                     :string           not null
#  created_at                :datetime         not null
#  updated_at                :datetime         not null
#  client_id                 :uuid             not null
#  isp_template_id           :uuid
#
# Indexes
#
#  index_client_isps_on_client_id             (client_id)
#  index_client_isps_on_client_id_and_status  (client_id,status)
#  index_client_isps_on_isp_template_id       (isp_template_id)
#
# Foreign Keys
#
#  fk_rails_...  (client_id => clients.id)
#  fk_rails_...  (isp_template_id => isp_templates.id) ON DELETE => nullify
#
class Client::Isp < ApplicationRecord
  self.table_name = "client_isps"

  ENCRYPTED_TEXT_FIELDS = %i[
    person_centered_summary
    strengths_and_preferences
    notes
  ].freeze

  ENCRYPTED_TEXT_FIELDS.each { |field| encrypts field }

  enum :status, {
    draft: 0,
    active: 1,
    archived: 2,
  }

  enum :review_cadence, {
    quarterly: 0,
    semi_annual: 1,
    annual: 2,
  }

  belongs_to :client, inverse_of: :isps
  belongs_to :isp_template, optional: true, inverse_of: :client_isps

  has_many :objectives,
    -> { order(:position, :created_at) },
    class_name: "Client::IspObjective",
    foreign_key: :client_isp_id,
    dependent: :destroy,
    inverse_of: :client_isp
  has_many :reviews,
    -> { order(reviewed_on: :desc, created_at: :desc) },
    class_name: "Client::IspReview",
    foreign_key: :client_isp_id,
    dependent: :destroy,
    inverse_of: :client_isp

  accepts_nested_attributes_for :objectives, allow_destroy: true, reject_if: :all_blank
  accepts_nested_attributes_for :reviews, allow_destroy: true, reject_if: :all_blank

  validates :title, presence: true

  before_validation :default_next_review_on, on: :create
  before_create :seed_objectives_from_template

  scope :ordered, -> { order(starts_on: :desc, created_at: :desc) }
  scope :includes_associated, -> { includes(:isp_template, :objectives, :reviews) }

  def cadence_interval
    case review_cadence
    when "quarterly" then 3.months
    when "semi_annual" then 6.months
    when "annual" then 12.months
    else 3.months
    end
  end

  private

  def seed_objectives_from_template
    return if isp_template.blank? || objectives.any?

    isp_template.isp_template_objectives.each do |template_objective|
      objectives.build(
        title: template_objective.title,
        category: template_objective.category,
        description: template_objective.description,
        position: template_objective.position,
      )
    end
  end

  def default_next_review_on
    return if next_review_on.present? || starts_on.blank?

    self.next_review_on = starts_on + cadence_interval
  end
end
