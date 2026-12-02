# == Schema Information
#
# Table name: document_versions
#
#  id             :uuid             not null, primary key
#  version_number :integer          not null
#  created_at     :datetime         not null
#  updated_at     :datetime         not null
#  document_id    :uuid             not null
#  uploaded_by_id :uuid
#
# Indexes
#
#  index_document_versions_on_document_id                     (document_id)
#  index_document_versions_on_document_id_and_version_number  (document_id,version_number) UNIQUE
#  index_document_versions_on_uploaded_by_id                  (uploaded_by_id)
#
# Foreign Keys
#
#  fk_rails_...  (document_id => documents.id)
#  fk_rails_...  (uploaded_by_id => users.id)
#
class DocumentVersion < ApplicationRecord
  ALLOWED_CONTENT_TYPES = (
    Attachment::Config.valid_document_types + Attachment::Config.valid_image_types
  ).freeze

  belongs_to :document, inverse_of: :document_versions
  belongs_to :uploaded_by, class_name: "User", optional: true

  def self.lockbox_file_options
    previous = Icr::EncryptionKeys.lockbox_previous_key
    return {} if previous.blank?

    { previous_versions: [{ master_key: previous }] }
  end

  has_one_attached :file

  encrypts_attached :file, **lockbox_file_options

  validates :version_number, presence: true, uniqueness: { scope: :document_id }
  validates :file,
    attached: true,
    content_type: { in: ALLOWED_CONTENT_TYPES, spoofing_protection: false },
    size: { less_than: Attachment::Config.max_document_size + 1.megabyte }

  before_validation :assign_version, on: :create

  private

  def assign_version
    return if version_number.present?

    current = if document&.persisted?
                document.document_versions.maximum(:version_number).to_i
              else
                0
              end
    self.version_number = current + 1
  end
end
