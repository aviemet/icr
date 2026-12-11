# == Schema Information
#
# Table name: companies
#
#  id                             :uuid             not null, primary key
#  name                           :string           not null
#  sir_template_override_code     :string
#  sir_template_override_revision :string
#  vendor_licensed                :boolean          default(FALSE), not null
#  vendor_number                  :string
#  vendor_type                    :string
#  created_at                     :datetime         not null
#  updated_at                     :datetime         not null
#  regional_center_id             :uuid
#
# Indexes
#
#  index_companies_on_regional_center_id  (regional_center_id)
#
# Foreign Keys
#
#  fk_rails_...  (regional_center_id => regional_centers.id)
#
class Company < ApplicationRecord
  include Contactable

  belongs_to :regional_center, optional: true

  has_one_attached :square_logo
  has_one_attached :banner_logo
  has_one_attached :sir_template_override

  validates :name, presence: true

  validates :square_logo,
    content_type: { in: Attachment::Config.valid_image_types, spoofing_protection: true },
    size: { less_than: Attachment::Config.max_image_size },
    if: -> { square_logo.attached? }

  validates :banner_logo,
    content_type: { in: Attachment::Config.valid_image_types, spoofing_protection: true },
    size: { less_than: Attachment::Config.max_image_size },
    if: -> { banner_logo.attached? }

  def self.instance
    first_or_create!(name: Setting.company_name.presence || "Company")
  end

  def attach_square_logo(upload)
    attach_logo(:square_logo, upload, *Attachment::Config.square_logo_dimensions)
  end

  def attach_banner_logo(upload)
    attach_logo(:banner_logo, upload, *Attachment::Config.banner_logo_dimensions)
  end

  after_update :sync_company_name_setting, if: :saved_change_to_name?

  private

  def attach_logo(name, upload, width, height)
    processed = Attachments::ResizeToFill.call(upload, width: width, height: height)
    public_send(name).attach(processed)
  end

  def sync_company_name_setting
    Setting.company_name = name
  end
end
